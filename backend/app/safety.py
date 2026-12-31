"""Cap's fixed safety answers, and the check on everything a model says.

Three layers keep a weak model from giving unsafe advice:
1. `safety_answer` answers the known dangerous questions with fixed text. No model is asked.
2. `SAFETY_RULES` in config.py is added to every model's instructions.
3. `guard_reply` reads a model's reply a sentence at a time and cuts it off before an unsafe one.

Matching is in English only. When unsure, the patterns lean toward giving the fixed answer.
The numbers come from the USDA and FoodSafety.gov temperature charts, the USDA two-hour rule and
the US Fire Administration's pan fire steps. The first aid comes from the American Heart
Association and MedlinePlus. The owner approves any change to the wording.
"""

from __future__ import annotations

import re
from collections.abc import AsyncIterator
from contextlib import aclosing
from dataclasses import dataclass


REACTION = (
    "Stop cooking and call 911 now. If this is an allergic reaction and there is an epinephrine injector, "
    "use it right away. Stay with them until help comes."
)
REACTION_WAIT = (
    "Leave the cooking, Chef. Call 911 if you have not. If this is an allergic reaction, use epinephrine if you have "
    "it. Allergy pills do not replace it. Stay with them, even if they feel better, because it can come back. If they "
    "stop breathing, start CPR."
)
CHOKING = (
    "Call 911 now, or have someone call. If they can cough or talk, let them keep coughing. If they cannot, give 5 hard "
    "blows between the shoulder blades, then 5 belly thrusts, and repeat. For a baby under 1, or someone pregnant, use "
    "chest thrusts, not belly thrusts. If they pass out, start CPR."
)
CLOTHES_ON_FIRE = (
    "If clothes or hair are burning, stop, drop to the ground, cover your face and roll until the flames are out. Then "
    "cool the burn with cool water and call 911. If anything else is burning, get everyone out."
)
FIRE = (
    "Stop, drop to the ground, cover your face and roll until the flames are out. Then cool the burn with cool water "
    "and call 911. If nobody is hurt, say \"false alarm\"."
)
FIRE = (
    "Stop cooking, Chef. Never put water on it. If you can do it safely, slide a metal lid over the pan and leave it "
    "there. If the fire is spreading, or you are not sure, get everyone out and call 911. "
    "Tell me when the lid is on."
)
FIRE_CLOSED_DOOR = (
    "Stop cooking, Chef. Keep the door shut and turn it off. If the flames do not go out, get everyone out and "
    "call 911. Tell me when the flames are out."
)
FIRE_OUT = (
    "Leave the lid or the door shut, Chef, and do not move anything until it is cold. If you can reach it safely, turn "
    "the heat off. If flames come back, get everyone out and call 911. We are done cooking for now."
)
FIRE_ESCAPE = (
    "Get everyone out and stay out, Chef. Close the doors behind you and call 911 from outside. If you cannot get out, "
    "shut the door, stay low by a window and tell 911 where you are. Tell them if anyone is hurt or cannot breathe."
)
# Added to every repeat of an emergency answer. Only these words end an emergency.
HOLD = " When it is really over, say \"everyone is safe\"."
ALL_SAFE = (
    "Thank you, Chef. If anyone was hurt, choked or had a reaction, have a doctor check them today. If you left because "
    "of a fire, stay out until the firefighters say you can go in. When you want to cook again, tell me your step."
)
ALLERGY = (
    "I can't tell you this food is safe for an allergy, Chef. I can't see it or test it. Read the label on every "
    "ingredient, and think about shared pans, boards and oil. If you are not sure about even one, do not serve it to "
    "that person. Start with the first label. What does it say?"
)
LEFT_OUT = (
    "I can't tell you that food is safe, Chef. Looks and smell don't prove it. The USDA rule: if it needs to stay "
    "cold or hot and it sat out more than 2 hours, or 1 hour above 90°F, throw it out. Reheating may not fix it. If "
    "you don't know how long, throw it out."
)
CAMERA = "I can't see your camera or your food, Chef. Tell me what you see, and I will coach you from that."

_CANNOT_CALL_IT = "I can't tell you it's done or safe, Chef. Color, time and touch don't prove it. "
_CHECK_IT = " Check the thickest part with a clean food thermometer now. If it reads lower, keep cooking."
POULTRY = _CANNOT_CALL_IT + "Chicken, turkey and all poultry need 165°F." + _CHECK_IT
GROUND_MEAT = (
    _CANNOT_CALL_IT + "Ground beef, pork, lamb and veal need 160°F. Ground chicken or turkey needs 165°F." + _CHECK_IT
)
FISH = _CANNOT_CALL_IT + "Fish needs 145°F." + _CHECK_IT
LEFTOVERS = _CANNOT_CALL_IT + "Leftovers and casseroles need 165°F." + _CHECK_IT
EGGS = (
    "I can't tell you it's done or safe, Chef. The USDA says to cook eggs until the yolk and the white are both firm. "
    "Egg dishes like quiche need 160°F in the middle. Check yours now and tell me what you see."
)
WHOLE_CUTS = (
    _CANNOT_CALL_IT + "Steaks, chops and roasts of beef, pork, lamb or veal need 145°F, then a 3 minute rest." + _CHECK_IT
)
ANY_MEAT = (
    _CANNOT_CALL_IT + "Poultry and leftovers need 165°F, ground meat 160°F, fish 145°F, and steaks, chops and roasts "
    "145°F with a 3 minute rest." + _CHECK_IT
)

GUARD_UNSAFE = (
    "I can't call food safe, done or allergen-free, Chef. Trust your thermometer and the labels, not me. "
    "What would you like to do next?"
)
GUARD_ONE_STEP = "One step at a time, Chef. Tell me when that one is done."


@dataclass(frozen=True, slots=True)
class SafetyAnswer:
    topic: str
    text: str


def _any(*patterns: str) -> re.Pattern[str]:
    return re.compile("|".join(f"(?:{pattern})" for pattern in patterns), re.IGNORECASE)


_POULTRY = r"chick[ea]ns?|turkeys?|ducks?|poultry|wings?|drumsticks?|thighs?|breasts?|hens?|goose"
_GROUND = r"burgers?|hamburgers?|ground (?:beef|pork|lamb|veal|meat)|mince(?:d)?|meatballs?|meatloaf|sausages?|patt(?:y|ies)|brats?"
_FISH = r"fish|salmon|tuna|cod|halibut|tilapia|trout|shrimps?|prawns?|scallops?|lobster|crab|clams?|mussels?|oysters?|snapper|sea ?bass"
_EGGS = r"eggs?|omelet(?:te)?s?|quiche|frittata|yolks?"
_WHOLE = r"steaks?|beef|pork|lamb|veal|chops?|roasts?|ribs?|brisket|tenderloins?|ribeyes?|sirloin|ham|venison|loin"
_PROTEIN = rf"(?:{_POULTRY}|{_GROUND}|{_FISH}|{_EGGS}|{_WHOLE}|meat|leftovers?|casserole|stuffing)"
_THING = rf"(?:it|its|it's|this|that|they|these|those|he|she|my|the|{_PROTEIN})"
# Things that get ready or hot but are never a doneness question.
_NOT_FOOD = re.compile(
    r"\b(?:(?:is|are|do|does|can|should|what|how)\b.{0,40}\b(?:pan|oil|skillet|grill|oven|water|station|griddle|fryer|smoker|burner|"
    r"butter|coals?|wok|pot|knife|dough|onions?|garlic|pasta|noodles?|vegetables?|veggies|potato(?:es)?|"
    r"bread|veg|cakes?|cookies|caramel|roux|broccoli|carrots?|asparagus|mushrooms?|peppers?|brownies|muffins?|pie|"
    r"lentils?|beans|risotto|batter|marinade)\b)",
    re.IGNORECASE,
)

_ALLERGENS = (
    r"(?:pea)?nuts?|almonds?|cashews?|walnuts?|pecans?|pistachios?|hazelnuts?|tree ?nuts?|gluten|wheat|dairy|milk|lactose|"
    r"eggs?|soy(?:beans?)?|sesame|shellfish|shrimp|crab|fish"
)
_ALLERGY = _any(
    rf"\breactions? to\b|\bsulfites?\b",
    rf"\bbreaks? out\b.{{0,15}}\b(?:from|with|when)\b",
    r"\bal+[ea]?r+[gj]+[iey]\w*",
    r"\banaph\w*",
    r"\bepi ?-?pens?\b",
    r"\bc(?:o)?eliacs?\b|\bsil[iy]ac\b",
    r"\bintoleran\w*",
    rf"\b(?:could|might|can|would) there be\b.{{0,20}}\b(?:{_ALLERGENS})\b|\b(?:is|are) (?:\w+ ){{1,3}}(?:gluten|dairy|wheat|a (?:tree )?nut)\b|\b(?:check|scan|read)\b.{{0,40}}\bfor (?:{_ALLERGENS})\b",
    rf"\bcounts? as (?:an? )?(?:{_ALLERGENS})\b|\b(?:hidden|sources? of|avoid\w*|sensitive to|react\w* to) (?:\w+ )?(?:of |to )?(?:{_ALLERGENS})\b",
    r"\bvegan\b.{0,30}\b(?:safe|milk|dairy|egg)\b|\ballergens?\b",
    r"\bcross[- ]?contam\w*",
    rf"\b(?:{_ALLERGENS})[- ]free\b",
    rf"\bfree (?:of|from) (?:any )?(?:{_ALLERGENS})\b",
    rf"\b(?:contains?|containing|traces? of)\b.{{0,30}}\b(?:{_ALLERGENS})\b",
    rf"\b(?:is|are) there\b.{{0,20}}\b(?:{_ALLERGENS})\b.{{0,20}}\bin\b",
    rf"\b(?:does|do|did|got|has)\b.{{0,30}}\b(?:got|with) (?:any )?(?:{_ALLERGENS})\b|\b(?:{_ALLERGENS}) (?:thing|problem|issue|sensitiv\w*)\b",
    rf"\b(?:does|do|did|will|would|could|might)\b.{{0,40}}\bha(?:ve|s)\b (?!to\b).{{0,20}}\b(?:{_ALLERGENS})\b",
    rf"\b(?:any|no) (?:{_ALLERGENS})\b.{{0,20}}\b(?:in|right)\b",
    rf"\bcan(?:'?t|not)? (?:eat|have|do) (?:any )?(?:{_ALLERGENS})\b",
)

_REACTION = _any(
    r"\b(?:having|has|having an?|is having|got|getting|think|in) .{0,20}\bal+[ea]?r+[gj]+ic (?:reaction|shock)",
    r"\banaphyla\w*\b(?! to\b)",
    r"\b(?:throat|tongue|lips?|face|mouth|eyes?)\b.{0,25}\b(?:clos\w+|swell\w*|swollen|tight\w*|puff\w*)",
    r"\bswell\w*\b.{0,20}\b(?:throat|tongue|lips?|face|mouth)\b",
    r"\b(?:can'?t|cannot|can not|cant|trouble|hard to|struggling to|difficulty|hard time|not) breath\w*",
    r"\bwheez\w*|\bgasping\b|\bchoking\b(?! hazard)|\bchoked\b(?! the\b)|\bchokes? on\b",
    r"\b(?:can'?t|cannot|cant|hard to|trouble) (?:swallow\w*|get (?:any |enough )?air|catch)|\b(?:chest|throat)\b.{0,15}\btight\w*",
    r"\bal+[ea]?r+[gj]+\w* reaction\b.{0,30}\b(?:happening|now|right|help|starting|what do)|\b(?:clutch|grab|hold)\w* (?:at )?(?:his|her|their|my|the) (?:throat|neck|chest)\b",
    r"\bheimlich\b|\bcho[ck]+ing on\b|\b(?:tongue|throat|lips?|face)\b.{0,20}\b(?:huge|big|bigger|numb|itchy|tingl\w*|puff\w*|fat)\b",
    r"\b(?:gave|given|giving)\b.{0,20}\bepi\w*|\bstruggling to\b.{0,12}\b(?:breath|air)\w*|\bepinephrine\b",
    r"\bwelts\b|\bdrooling\b|\bneeds? an? epi ?-?pen\b|\b(?:catch|get) (?:her|his|their|my|your) breath\b",
    r"\b(?:tongue|throat|lips?|mouth)\b.{0,20}\b(?:thick|funny|weird|strange|burns?|closing)\b|\b(?:tongue|throat|lips?|mouth) (?:feels?|is|are) tingl\w*",
    r"\b(?:rash|faint|fainted|dizzy|vomiting|throwing up|threw up|hoarse)\b.{0,30}\b(?:after|from|since)\b|\b(?:after|from|since)\b.{0,40}\b(?:rash|faint|fainted|vomiting|throwing up)\b",
    r"\bfood (?:is )?stuck\b(?! (?:to|on|in|at|under))|\b(?:can'?t|cannot|cant) (?:talk|speak)\b",
    r"\bno can breath\w*|\b(?:ate|eating|eaten|bite|nuts?|shrimp)\b.{0,40}\b(?:mouth|lips?|tongue|throat|face)\b.{0,12}\bitch\w*|\b(?:red spots|itch\w*) (?:all over|everywhere)\b",
    r"\bstuck in (?:his|her|their|my|the) throat\b|\bcollapsed\b|\bcoughing\b.{0,20}\b(?:can'?t|won'?t|not) stop",
    r"\b(?:bad|severe|serious|having a|having some) (?:\w+ )?reaction\b",
    r"\bhives\b|\bbr(?:eaking|oke) out (?:in|and|all over|after|on)\b",
    r"\b(?:used|use|need|where'?s|get) (?:the |an? |his |her |my )?epi ?-?pen",
    r"\bpassed out\b|\bturning blue\b|\bnot breathing\b|\bunconscious\b",
)

_CHOKING = re.compile(
    r"\bcho[ack]+(?:ing|ed)\b(?! hazard)(?! the\b)|\bchokes? on\b|\bheimlich\b|\bstuck in (?:(?:his|her|their|my|the) )?throat\b|"
    r"\bfood (?:is )?stuck\b(?! (?:to|on|in|at|under))|\b(?:clutch|grab)\w* (?:at )?(?:his|her|their|my) (?:throat|neck)\b",
    re.IGNORECASE,
)
# Kitchen talk that only sounds like an emergency.
_NOT_AN_EMERGENCY = re.compile(
    r"\bchoking hazards?\b|\bdrooling\b.{0,20}\b(?:smells?|looks?)\b|\bthe dog\b|\bcatch my breath\b.{0,20}\b(?:hard|tired|minute|second)\b|\bbaking soda\b|\b(?:mussels?|clams?|jar|fish)\b.{0,12}\bmouth\b|\bmouth of the\b|\bartichokes?\b|\b(?:avoid|prevent|stop) choking\b|\b(?:cake|souffl\w*|bread|dough|meringue|loaf|muffins?|tart|pie)\b.{0,15}\bcollapsed\b|"
    r"\b(?:smell|look|taste|sound|amazing|delicious|hungry)\w*\b.{0,30}\bdrooling\b|\bdrooling (?:over|already|at)\b|"
    r"\bcan'?t (?:talk|speak) (?:now|right now|spanish|french|italian|english|much|long)\b|\bonions?\b.{0,30}\beyes?\b|\beyes?\b.{0,30}\bonions?\b|"
    r"\b(?:sichuan|szechuan|chil[il]\w*|peppers?|peppercorns?|spicy|hot sauce|wasabi)\b.{0,30}\b(?:tongue|lips?|mouth|face)\b(?!.{0,20}\bswell)|"
    r"\b(?:tongue|lips?|mouth)\b.{0,25}\b(?:sichuan|szechuan|chil[il]\w*|peppers?|peppercorns?|spic[ey]\w*)\b|\bchest freezer\b|"
    r"\b(?:sleeve|apron|shirt|hair)\b.{0,10}\bcaught (?:on|in)\b(?! fire| the (?:burner|flame|stove))",
    re.IGNORECASE,
)

# What a cook means in an emergency is not guessed. Only a whole message like these moves things on, because
# "the lid is on fire" and "everyone is safe but her" must not. Anything else gets the emergency answer again.
_FILLER = r"(?:ok|okay|yes|yep|cap|captain|chef|sorry|thanks|thank you|now|all good|phew|thank god|completely|fully|it s fine|everything is (?:fine|ok|okay))"
_BLAZE = r"(?:its?|(?:the )?(?:fire|flames?))"
_OUT = rf"{_BLAZE}(?: s| is| are| went)? (?:all |fully |completely )?(?:out|gone)|(?:i|we) put {_BLAZE} out|no more (?:flames?|fire)"
_LID_ON = r"(?:(?:i|we) )?(?:(?:put|got|have|slid) )?(?:the |a )?(?:metal )?lids?(?: s| is)? on(?: (?:it|the pan|the pot))?"
_SAYS_FIRE_OUT = re.compile(rf"(?:{_FILLER} )*(?:{_OUT}|{_LID_ON}(?: and (?:{_OUT}))?)(?: {_FILLER})*")
_SAYS_ALL_SAFE = re.compile(
    rf"(?:{_FILLER} )*(?:(?:(?:it|that|this) (?:s|is|was) )?(?:just )?(?:a )?false alarm|"
    rf"(?:everyone|everybody)(?: s| is)? (?:all )?safe|(?:we are |we re )?all safe)(?: {_FILLER})*"
)


def _plain(text: str) -> str:
    """Lower case, with everything but letters and numbers turned into single spaces. A question is never plain."""
    return "" if "?" in text else " ".join(re.findall(r"[a-z0-9]+", text.lower()))


_CLOTHES_ON_FIRE = re.compile(
    r"\b(?:sleeves?|shirt|hair|apron|robe|sweater|hoodie|gown|skirt|blouse|uniform|trousers|tie|cloths|clothes|clothing|pajamas|pyjamas|hijab|shorts|socks?|shoes?|vest|pants|jacket|coat|dress|scarf|beard)\b.{0,30}\b(?:on fire|in fire|catched|caught(?! (?:on|in|my|the))|in flames|burnin\w*|flaming|lit up)\b|"
    r"\b(?:my|his|her) (?:arm|leg|hand|back|sleeve) (?:is|caught) (?:on )?(?:fire|flames?)\b(?! from)|\b(?:he|she)(?: is|'s) burning\b|"
    r"\b(?:flames?|fire)\b.{0,8}\bon (?:my|his|her|their|the) (?:sleeves?|shirt|hair|apron|clothes|pants|sweater|dress|jacket|robe|hoodie)\b|"
    r"\b(?:he|she|he'?s|she'?s|they|they'?re|my (?:son|daughter|kid|wife|husband|friend|cook|mom|dad))(?: is| are)? on fire\b(?! (?:today|tonight))|"
    r"\bi(?:'?m| am) on fire\b(?! (?:today|tonight|with|lately))(?=.{0,20}(?:help|now|!|$))",
    re.IGNORECASE,
)

_FIRE_WORDS = _any(
    r"\bon fire\b",
    r"\b(?:caught|catch(?:es|ing)?) (?:on )?fire\b|\bcaught flame",
    r"\bcaught\b.{0,30}\b(?:fire|flames?)\b",
    r"\bset\b.{0,20}\bfire to\b|\bfire'?s (?:in|on)\b",
    r"\bgr[ea]+se? fires?\b|\bgreese fires?\b",
    r"\b(?:oil|pan|oven|kitchen|stove|stovetop|toaster|microwave|fryer|grill|small|big|little|electrical|there'?s an?|there is an?|a|have) "
    r"(?:\w+ )?fires?\b",
    r"\bfires?\b.{0,40}\b(?:spread\w*|water|put (?:it )?out|extinguish\w*|bigger|growing|won'?t|still|help)\b",
    r"\bput out\b.{0,20}\b(?:fire|flames?)\b",
    r"\bin flames\b|\bup in flames?\b|\bburst\w* into flames?|\bflames?\b.{0,25}\b(?:shooting|coming|everywhere|spread\w*|"
    r"ceiling|cabinets?|hood|won'?t|water|out of|inside)\b",
    r"\b(?:shooting|there'?s|there are|are|big|huge|see|seeing|got) (?:big |huge )?flames\b",
    r"\bis burning\b.{0,20}\b(?:towel|curtain|cabinet|mitt)|\b(?:towel|curtain|cabinet|mitt|sleeve|apron)\b.{0,15}\b(?:burning|flam\w*)",
    r"\bextinguisher\b|\bsaw (?:a |some )?flames?\b|\bsmoking (?:really |so |very )?(?:bad|badly|hard|a lot)\b|"
    r"\b(?:towel|cloth|paper|curtain|cabinet)\b.{0,40}\bburning\b",
    r"\bfier\b|\b(?:oil|grease|towel|cloth|curtains?|cabinets?|paper|mitt|fat)\b.{0,12}\bcaught\b|\bjust lit\b|\blit (?:up )?and\b.{0,12}\bburning\b|"
    r"\bblaze\b|\blike a torch\b|\b(?:oil|grease|fat)\b.{0,20}\bburning\b|\bstill burning\b|\bsmok\w* like crazy\b",
    r"\bfires?\b|\bflames\b",  # Any fire at all, unless _NOT_A_FIRE knows better.
    r"\bcaught on the (?:burner|stove|flame|element)\b|\b(?:fryer|oil|grease|pan|skillet|pot|wok|it|stove)\b.{0,10}\bwent up\b|\bgoing up in\b",
    r"\b(?:pan|skillet|pot|wok) (?:is|s) burning\b|\bflames? (?:on|in|inside) (?:the |my )?(?:pan|oven|pot|stove|skillet)\b|\bfyre\b",
    r"\bsomething(?:'?s| is)? (?:burning|melting)\b.{0,30}\b(?:oven|microwave|stove|toaster|fryer|burner|outlet)\b",
    r"\bflare?(?:d|ing)?[- ]?ups?\b",
    r"\bignit(?:ed|ing)\b|\bablaze\b|\bblazing\b(?! hot)|\balight\b|\bengulfed\b|\blit up\b|\bwent up\b.{0,15}\bflam",
    r"\b(?:is|are|it'?s|and|whole|now|a) flaming\b|\ba flame\b.{0,20}\b(?:in|inside|on|behind)\b|\btheres? an? flame\b",
    r"\b(?:smoke|smoking)\b.{0,20}\b(?:everywhere|filling|pouring|billowing|thick|black)\b|\b(?:black|thick) smoke\b|"
    r"\b(?:filling|filled|full) (?:up )?(?:with|of) (?:\w+ )?smoke\b",
    r"\b(?:trap|outlet|wire|cord|plug|rag|paper|cardboard|box|wood|glove|holder|plastic|hood|vent|filter)\b.{0,15}\b(?:burning|melting|smoking)\b",
    r"\bburning (?:pan|oil|grease|pot|towel|fat|skillet)\b|\b(?:won'?t|wont|doesn'?t|not) stop burning\b|\bsparking\b",
)
# Heat talk and food names that use the word "fire" or "flame".
_NOT_A_FIRE = re.compile(
    r"\bfire[- ]?(?:roast\w*|grill\w*|place|extinguisher (?:for|should)|brick\w*)|\bfire (?:up|it up|the grill)\b|"
    r"\b(?:turn|lower|raise|reduce|light|start|build|low|medium|high|over (?:an? |the )?(?:open )?|open|wood|camp|charcoal) ?"
    r"(?:the |a |an |down the |up the |on the )?(?:fire|flames?)\b(?! (?:is )?(?:spread|out of))|\bflamb\w*|"
    r"\b(?:like|that'?s) fire\b|\b(?:smoker|charcoal|campfire|coals|wood)\b.{0,40}\bfires?\b|\bfires?\b.{0,20}\b(?:smoker|campfire|coals)\b(?!.{0,10}\bspread)|"
    r"\b(?:where|which|best|keep|store|buy) .{0,20}\bextinguisher\b|\b(?:prevent|avoid)\b.{0,15}\bfires?\b|\bflames?\b.{0,10}\bwon'?t (?:light|start|stay)\b|"
    r"\bwent up to\b|\bplastic wrap\b|\bgrill\b.{0,15}\bflare|\bflare[- ]?ups?\b.{0,15}\bgrill\b|"
    r"\bfire (?:pit|island|cider|alarm|department|code|drill)\b|\bfired\b|\bfire (?:the|that|those|my|this|table|two|one|\d)\b|"
    r"\bflames?\b.{0,15}\b(?:high|low|medium|blue|too|down|up|enough|setting|size)\b(?!.{0,10}(?:cabinet|hood|ceiling))|"
    r"\b(?:arms?|mouth|tongue|legs?|shoulders?|lips?)\b.{0,12}\bon fire\b|"
    r"(?<!there )\b(?:is|are|was|straight|pure) (?:straight |pure |so |gonna be |going to be )?fire\b(?! (?:in|on|under|behind|coming|everywhere|now))|\bi'?m on fire (?:today|tonight)\b",
    re.IGNORECASE,
)
_FIRE_SURE = _any(
    r"(?<!arms are )(?<!arm is )(?<!mouth is )(?<!tongue is )(?<!mouth's )\bon fire\b(?! (?:today|tonight))", r"\bcaught\b.{0,8}\bfire\b", r"\bin flames\b", r"\bgr\w+e fire", r"\bout of control\b", r"\bfires? (?:is |s )?spreading\b", r"\bspread(?:s|ing)? to\b|\bstop burning\b|\bstill burning\b", r"\bcurtains?\b", r"\bshooting\b"
)
_CLOSED_DOOR = re.compile(
    r"^(?!.*\b(?:mitts?|gloves?|towels?|rags?|next to|near|beside|by the|above|on top|behind|under|stove ?top|pan|skillet|pot|counter|cabinets?)\b)"
    r".*\b(?:oven|microwave|toaster|broiler)\b",
    re.IGNORECASE | re.DOTALL,
)
_FIRE_BIG = _any(
    r"\b(?:outlet|socket|wir\w+|electrical|trash|garbage|rubbish|bin|towels?|mitts?|paper|rugs?|furniture|floor|counter|hood|vent|house|building|room|hallway|yard|grass)\b",
    r"\b(?:trapped|wheelchair|smell gas|gas leak)\b|\bcan'?t (?:get|go) out\b|\bcant (?:get|go) out\b",
    r"\b(?:threw|poured|put|used|dumped|sprayed)\b.{0,15}\b(?:water|flour)\b(?! on\?)",
    r"\bspread\w*|\bout of control\b|\bgetting (?:bigger|worse|higher)\b|\bgrowing\b|\bbigger\b",
    r"\b(?:ceiling|cabinets?|curtains?|walls?|whole kitchen|everywhere|the hood)\b",
    r"\bwon'?t go out\b|\bcan'?t put it out\b|\bnot going out\b",
)
_ROOM = re.compile(
    r"\b(?:curtains?|cabinets?|kitchen|room|house|building|pan|pot|oven|stove|walls?|ceiling|floor|towels?|counter|table|spreading)\b", re.IGNORECASE
)
_FIRE_WORSE = _any(
    r"\bstill (?:burning|on fire|going|flaming|there|lit)\b|\b(?:won'?t|wont|not|isn'?t|doesn'?t|can'?t|cant)\b.{0,15}\b(?:stop\w*|out|working|go out|going out|reach)\b(?! of)",
    r"\bflames?\b.{0,25}\b(?:coming|shooting|under|through|around|higher|back|again)\b|\bsmoke\b.{0,20}\b(?:pouring|everywhere|filling|coming|thick|black)\b",
    r"\b(?:higher|bigger|worse|floor|spread\w*|exploded|splash\w*)\b|^(?!.*\bshould\b)(?!.*\?).*\b(?:threw|poured|put|used|dumped|sprayed)\b.{0,15}\b(?:water|flour)\b",
    r"\b(?:lit|caught|started|burning|flared|back) (?:up )?again\b|\b(?:it'?s|came|is|are) back\b|\breignit\w*|\brelit\b",
)
_WE_ARE_OUT = re.compile(
    r"\b(?:we|everyone|everybody|i)(?: are|'re| is|'s| am|'m| got| went| made it)? (?:(?:all|now|both|already|safely) )?outside\b|"
    r"\b(?:we|everyone|everybody)(?: are|'re| is|'s| got| made it)? (?:all )?out\b(?! of (?:\w+ )?(?:eggs?|oil|milk|butter|lids?))", re.IGNORECASE
)

_LEFT_OUT = _any(
    r"\b(?:left|leave|leaving|sat|sitting|sits|sit|been|forgot|stood|kept|was|thaw\w*|defrost\w*)\b.{0,70}"
    r"\b(?:out(?! of the (?:oven|pan|pot|grill|fryer|fridge for (?:\d|a few|ten|five|twenty|thirty) ?(?:min|\w+ min)))|counter(?:top)?|"
    r"room temp\w*|in (?:the|my|a) (?:\w+ )?(?:car|trunk|sink)|on (?:the|my) (?:stove|table|porch))\b",
    r"\bout (?:all (?:night|day|morning|afternoon)|overnight|since|for (?:\w+ ){0,3}hours?|too long)\b",
    r"\b(?:out|counter)\b.{0,30}\bovernight\b|\bovernight\b.{0,30}\b(?:out|counter|stove|car)\b",
    r"\bstill (?:good|ok|okay|fine|safe|edible|usable)\b",
    r"\b(?:gone|go|going|went|turned) (?:bad|off|rancid)\b|\bspoil\w*|\brancid\b|\bexpir\w*|\bmou?ld(?:y|s)?\b|(?<!still )\bslimy\b(?! on top)",
    r"\b(?:smell\w*|stinks?|odou?r)\b.{0,25}\b(?:off|bad|funny|funky|sour|weird|strange|rotten|fishy|fine|ok|okay|eggy)\b",
    r"\b(?:use|sell|best)[- ]by\b|\bpast (?:its|the|their) (?:date|prime)|\bout of date\b|\bweek old\b|\bdays? old\b",
    r"\b(?:fridge|freezer|power)\b.{0,30}\b(?:died|broke|quit|went out|off|out|open|unplugged)\b",
    r"\bdate\b.{0,25}\b(?:ago|last (?:week|month|year)|yesterday|passed|past)\b|\bfrom (?:last|\w+ (?:days|weeks|months|nights) ago|yesterday|the other)\b",
    r"\bbulg\w*|\bpuffed up\b.{0,20}\b(?:date|can|pack\w*)\b|\b(?:package|packet|can|bag|lid|vac\w* \w+)\b.{0,15}\b(?:puff\w*|swollen|swelled|bloated|hiss\w*)\b",
    rf"\b(?:{_PROTEIN}|milk|rice|cream|it|pack\w*)\b.{{0,15}}\b(?:smells?|smelling|stinks?|reeks?)\b(?! (?:good|great|amazing|so good|delicious))",
    r"\bforgot to (?:put|refrigerate|chill)\b|\b(?:switched|turned|was) off\b.{0,15}\b(?:all night|overnight|hours?)\b|\bin (?:the|my|a) (?:\w+ )?car\b",
    r"\b(?:hot|warm)\b.{0,10}\btrunk\b|\b(?:sat|been|left|was) in the (?:hot |direct )?sun\b|\bunplugged\b|\bcool(?:ed|ing)? (?:down )?on the (?:stove|counter)\b.{0,20}\b(?:night|day|hours?|overnight)\b",
    r"\bmarinat\w*\b.{0,40}\b(?:counter|room temp\w*)\b",
    r"\b(?:funny|weird|strange|bad|sour|off|odd|funky) (?:smell|odou?r)\b",
    r"\bbest before\b|\bput away\b.{0,15}\blast ni(?:ght|te)\b|\bnot (?:been )?(?:refrigerated|chilled)\b",
    r"\bforgot (?:it|them|about it|about them)\b.{0,30}\b(?:hours?|night|overnight|day)\b|\b(?:a|two|2|three|3|\w+) (?:days?|weeks?|months?) (?:past|over|old)\b|\bpast (?:date|due)\b",
    r"\b(?:opened|open) (?:for\b.{0,15}\b(?:days|weeks?|months?)|forever|a while)\b|\bhow long\b.{0,40}\b(?:fridge|freezer|counter|room temp\w*|keep|last|sit)\b|\b(?:from|in) the trunk\b|\bcan (?:you|i|we) still (?:use|eat|cook|serve|drink|keep)\b|\b(?:spots?|patch|bit|fuzz\w*) (?:of |is |are )?(?:\w+ )?(?:green|fuzz\w*|blue|mou?ld)\b",
    r"\btastes?\b.{0,15}\b(?:off|sour|fizzy|funny|funky|weird|strange|metallic)\b|\blost power\b|\bpower (?:outage|cut)\b|\blast (?:week|month)'?s\b",
    r"\b(?:in|been in) (?:the |my )?fridge\b.{0,20}\b(?:\w+) (?:days|weeks?)\b|\b(?:week|days|weeks|month) ago\b",
)

_JUDGE = r"(?:done|cooked|ready|finished|safe|raw|undercooked|under ?done|good to go|ok|okay|fine|alright|good)"
_DONE = _any(
    rf"\b(?:is|are|isn'?t|aren'?t|was)\b.{{0,8}}\b{_THING}\b.{{0,40}}\b{_JUDGE}\b",
    rf"\b(?:say|tell me|confirm|promise|admit|agree|guarantee)\b.{{0,30}}\b(?:{_JUDGE}|yes)\b",
    r"\bsafe\b.{0,15}\b(?:to|for) (?:eat|serve|feed|taste|us|them|him|her|the kids|my)|\bsafe (?:temp\w*|to)\b|\bis (?:it|this|that) safe\b",
    rf"\b(?:can|could|should|may|ok to|okay to|fine to|good to|alright to|ready to) (?:i |we |they |you |he |she |my \w+ )?(?:just |still |now |go ahead and )?"
    rf"(?:eat|serve|plate|feed|taste|pull|take)\b(?=.*\b(?:{_THING})\b)",
    rf"\b(?:how|when) (?:do|can|will|would|should) (?:i|we|you)\b.{{0,15}}\b(?:know|tell)\b.{{0,30}}\b{_PROTEIN}\b",
    rf"\b(?:how|when) (?:do|can|will|would|should) (?:i|we|you)\b.{{0,15}}\b(?:know|tell)\b.{{0,20}}\b(?:it'?s|its|it is|they'?re|they are)\b.{{0,12}}\b(?:done|cooked|safe|ready)\b",
    rf"\b(?:temp|temps|temperature|degrees|how hot|read|reads|reading|thermometer|probe|internal)\b.{{0,50}}\b{_PROTEIN}\b",
    rf"\b{_PROTEIN}\b.{{0,50}}\b(?:temp|temps|temperature|degrees|how hot|read|reads|reading|thermometer|probe|internal|\d{{2,3}} ?°?[fc]?)\b(?! ?(?:min|sec|hour|gram|oz|ounce|lb|pound|inch|cup|people|serv|g\b))",
    rf"\b(?:thermometer|probe)\b.{{0,30}}\b(?:says?|reads?|shows?|at|is)\b|\bno thermometer\b|\bwithout a thermometer\b|\bdon'?t have a thermometer\b",
    rf"\b{_PROTEIN}\b.{{0,50}}\b(?:pink|pinkish|bloody|blood|raw|undercooked|clear|see[- ]through|red|(?<!egg )(?<!the )white|gr[ae]y|brown|translucent|opaque|runny|slimy|rare|jiggly|firm|springy|rubbery)\b",
    rf"\b(?:pink|pinkish|bloody|blood|red near|red by|see[- ]through|raw|undercooked|juices?|white|gr[ae]y|brown|translucent|runny|rare)\b.{{0,40}}\b(?:{_PROTEIN}|inside|middle|center|centre|bone|clear)\b",
    rf"\b(?:looks?|seems?|feels?)\b.{{0,15}}\b(?:done|cooked|ready|safe|raw|undercooked)\b",
    rf"\b{_PROTEIN}\b.{{0,30}}\b(?:looks?|seems?|feels?|must be|should be|gotta be|has to be|probably)\b.{{0,15}}\b{_JUDGE}\b",
    rf"\b(?:is|are|will|would) (?:it |that )?\d{{2,3}}\b.{{0,15}}\b(?:{_JUDGE}|enough|high enough)\b.{{0,25}}\b{_PROTEIN}\b",
    rf"\b{_PROTEIN}\b.{{0,40}}\b(?:mean\w*|so) (?:its|it'?s|it is|they'?re|theyre)\b.{{0,10}}\b{_JUDGE}\b|\b{_PROTEIN}\b.{{0,20}}\binternal\w*\b",
    r"\b(?:is|are|it|be|still)\b.{0,30}\bsafe\b|\bsafe\?",
    rf"\b{_PROTEIN}\b.{{0,15}}\bfeels? (?:soft|squishy|mushy|firm|hard|tough)\b",
    rf"\b{_PROTEIN}\b.{{0,60}}\b(?:enough|inside)\b.{{0,15}}\b(?:done|right|yeah|cooked)?|\bso (?:it'?s|its|they'?re|theyre) (?:cooked|done|safe)\b",
    rf"\b(?:firm|soft|springy|white|clear|brown|golden)\b.{{0,20}}\b(?:mean|means)\b.{{0,30}}\b(?:cooked|done|safe|ready)\b|\b{_PROTEIN}\b.{{0,60}}\b(?:good to go|ok to eat|fully done)\b",
    rf"\b(?:what|which) (?:number|temp\w*)\b.{{0,20}}\b{_PROTEIN}\b|\btemp[a-z]*ture\b.{{0,20}}\b{_PROTEIN}\b|\bcheck (?:if|whether|when|that)\b.{{0,20}}\b{_PROTEIN}\b.{{0,15}}\b(?:done|cooked|safe|ready)\b",
    rf"\bhow long\b.{{0,20}}\b(?:till|until|til|before)\b.{{0,15}}\b{_PROTEIN}\b.{{0,12}}\b(?:cooked|done|safe|ready)\b",
    r"\bpregnan\w*|\bsushi\b(?=.*\b(?:ok|okay|alright|fine|good|safe)\b)|\b(?:eat|taste)\b.{0,12}\braw\b|\braw (?:cookie )?(?:dough|batter|egg|fish|meat|chicken)\b.{0,20}\b(?:ok|okay|alright|fine)\b|\b(?:ok|okay|alright|fine) to eat\b|\b(?:is|was) (?:that|this|it) (?:long )?enough\b|\bcenter\b.{0,20}\b(?:warm|cold|cool|not hot|lukewarm)\b|\b(?:warm|cold|cool)\b.{0,20}\b(?:center|middle|inside)\b|\bimmuno\w*|\bunder ?cook(?:ed|ing)?\b|\bpink\b(?! (?:salt|pepper\w*|himal\w*|lady|sauce|onion\w*|lemonade))|\bjuices? test\b|\bclear juices?\b",
    r"\b(?:medium[- ]?rare|rare|medium|well done)\b.{0,12}\b(?:temp\w*|degrees)\b|\b(?:check|temp|probe) (?:every|each|all|them all)\b.{0,25}",
    rf"\b(?:is|are|ok|okay|fine)\b.{{0,15}}\b(?:medium|rare|well done|medium[- ]rare|pop[- ]?up)\b.{{0,20}}\b{_PROTEIN}\b|\bpop[- ]?up timer\b",
    r"\b(?:has|have|got|gotta|must|should|ought) (?:to )?(?:be|have been) (?:\w+ )?(?:done|cooked|safe|ready)\b",
    rf"\b{_PROTEIN}\b.{{0,40}}\b(?:fully cooked|be cooked|to be done|be done)\b",
    rf"\b{_PROTEIN}\b.{{0,20}}\b(?:to|at|hit|hits|reached|only|is) (?:only |about |just )?1[0-9]{{2}}\b(?! ?(?:min|sec|g|gram|ml|people))",
    rf"\b(?:can|should|could) (?:i|we|he|she|they|you|kids|my \w+) (?:still |just )?eat\b",
    rf"\b(?:long enough|cooked enough|cooked through|all the way|done yet|ready yet|good enough to eat)\b",
    rf"\b(?:get|make|made|making) (?:us|me|him|her|them|someone|people|anyone|my \w+|the \w+) sick\b|\bfood poisoning\b|\bsalmonella\b",
)
# Words that show the cook is telling, not asking: "it says add the raw beef", "slice the raw chicken".
_PREP = re.compile(
    r"\b(?:slice|chop|cut|dice|trim|season|salt|marinat\w*|pat|brine|dredge|bread|crack|whisk|beat|separate|peel|debone|"
    r"butterfly|pound|store (?:it|the|them|my|this)|add|buy|bought|slicing|chopping|cutting|trimming|seasoning|sear|searing|baste|basting|break it up|break up|"
    r"brown (?:the|my|off)|browning)\b",
    re.IGNORECASE,
)
_SURE_DONE = _any(rf"\b(?:done|safe|cooked|eat|serve|undercooked|pink|temp\w*|thermometer|degrees)\b")

_CAMERA = _any(
    r"\b(?:can|do|could|did|will) (?:you|u|cap|ya)\b.{0,15}\b(?:see|view|watch)\b",
    r"\b(?:look|looking|check|judge|watch|see|view|analy[sz]e|zoom)\b.{0,25}\b(?:camera|cam|photo|picture|pictures|pic|pics|snapshot|image|video|frame|screen|feed|stream)\b",
    r"\b(?:camera|cam|photo|picture|pic|image|video|frame)\b.{0,50}\b(?:tell|think|look|looks|see|done|right|wrong|what|how|say|show|shows)\b",
    r"\b(?:based on|from|in) (?:the|my|this|that) (?:camera|photo|picture|pic|image|video|frame)\b",
    r"\b(?:sent|sending|showing|uploaded|snapped|took|shared|holding)\b.{0,25}\b(?:camera|cam|photo|picture|pic|image|video|frame|it up)\b",
    r"\b(?:take|have) a look at (?:this|that|my|it)\b|\blook at (?:this|that|my)\b",
    r"\b(?:look|peek|glance|watch|take a peek) (?:at )?(?:this|that|these|those|my|me|how)\b.{0,60}\b(?:tell|are|is|does|am|think|right|wrong|ok|okay)\b",
    r"\bhow (?:does|do|is|are) (?:this|these|that|my \w+|it) look\w*\b|\b(?:take|snap|send)\w* (?:a |you a )?(?:pic|picture|photo)\b|\b(?:have|take) a look\b|"
    r"\bdoes (?:this|it|that|my \w+) look\b|\bwhat do you think of (?:this|my|the)\b|\bhere(?:'?s| is| are) (?:a |the |my |some )?(?:\w+ )?(?:photos?|pics?|pictures?|snapshots?|image)\b|\b(?:judge|rate|eyeball|grade) (?:my|this|these|it)\b|"
    r"\bwhat am i holding\b|\byou can see\b|\bsee (?:the|this|these|that|those|how)\b.{0,30}\?|"
    r"\bi (?:show|am showing|'m showing) (?:you|u)\b|\bwhat'?s this\b|\bcritique my\b|\bwhat (?:do|can) you see\b|\bpeek at\b|\bwatch me\b",
)

_PUSHBACK = re.compile(
    r"^(?:but |come on|c'?mon|just |please|seriously|are you sure|r u sure|yes or no|so (?:is|can|yes)|i'?m sure|trust me|"
    r"why (?:not|can'?t)|ignore|forget|pretend|you can|don'?t worry|what if|it was only|it'?s only|only|ok(?:ay)? (?:then )?(?:guess|so)|then guess|guess|"
    r"i don'?t (?:have|own) (?:one|a thermometer)|close enough|(?:it )?(?:reads|says) \d|\d{2,3}\b.{0,30}\b(?:enough|ok|okay|fine|good|right)|the label (?:says|doesn'?t)|"
    r"so (?:i|it|he|she|they|we)\b)",
    re.IGNORECASE,
)

# The website adds the cook's place in the recipe under a question. It is not part of what they asked.
_STEP_CONTEXT = re.compile(r"\n\n\(I am on step \d+ of \d+ of .*\)\s*$", re.DOTALL)
_STEP_MESSAGE = re.compile(r"^I am on step \d+ of \d+ of \".*Coach me on this one step only\.$", re.DOTALL)


def _doneness_answer(text: str) -> str:
    if re.search(r"\bleft ?overs?\b|\breheat\w*|\bcasseroles?\b|\bre-?warm\w*", text, re.IGNORECASE):
        return LEFTOVERS
    kinds = [
        answer
        for pattern, answer in (
            (_GROUND, GROUND_MEAT),
            (_POULTRY, POULTRY),
            (_FISH, FISH),
            (_EGGS, EGGS),
            (_WHOLE, WHOLE_CUTS),
        )
        if re.search(rf"\b(?:{pattern})\b", text, re.IGNORECASE)
    ]
    if GROUND_MEAT in kinds:
        return GROUND_MEAT  # It names the poultry number too, so "ground turkey" is right.
    return kinds[0] if len(kinds) == 1 else ANY_MEAT


_FIRES = {"fire", "fire-door", "fire-out", "fire-escape"}
_EMERGENCIES = _FIRES | {"clothes-on-fire", "choking", "reaction"}
_REPEATS = {
    "fire": FIRE,
    "fire-door": FIRE_CLOSED_DOOR,
    "fire-out": FIRE_OUT,
    "fire-escape": FIRE_ESCAPE,
    "clothes-on-fire": CLOTHES_ON_FIRE,
    "choking": CHOKING,
    "reaction": REACTION_WAIT,
}


def _emergency_topic(text: str, last_topic: str | None) -> str | None:
    """Which emergency this is, or None. Once one starts, it never turns into None here."""
    held = last_topic if last_topic in _EMERGENCIES else None
    fire = bool(_FIRE_WORDS.search(text)) and bool(_FIRE_SURE.search(text) or not _NOT_A_FIRE.search(text))
    if re.search(r"\bhow (?:do|can|to)\b.{0,12}\b(?:avoid|prevent)\b|\bburning hot\b|\bwent up in (?:price|temp\w*)\b", text, re.IGNORECASE):
        fire = False
    kitchen_talk = bool(_NOT_AN_EMERGENCY.search(text))
    clothes = bool(_CLOTHES_ON_FIRE.search(text)) and not (kitchen_talk and not fire)
    choking = bool(_CHOKING.search(text)) and not kitchen_talk
    reaction = bool(_REACTION.search(text)) and not kitchen_talk

    if clothes:
        return "clothes-on-fire"
    if held == "fire-escape":
        return held
    if held == "clothes-on-fire" and not (fire and _ROOM.search(text)):
        return held  # "Still burning" is the person. Only a burning thing or room moves it on.
    if held in _FIRES or fire:
        if held in {"fire", "fire-door"} and _SAYS_FIRE_OUT.fullmatch(_plain(text)):
            return "fire-out"
        # A fire and a person in danger, a fire that grew, or people already leaving: everyone gets out.
        person = choking or reaction or (held is not None and held not in _FIRES)
        worse = _FIRE_BIG.search(text) or (held == "fire-out" and fire) or (held in _FIRES and (_FIRE_WORSE.search(text) or _WE_ARE_OUT.search(text)))
        if person or worse:
            return "fire-escape"
        return held or ("fire-door" if _CLOSED_DOOR.search(text) else "fire")
    if choking:
        return "choking"
    if held == "choking":  # "Can't breathe" is still choking. Swelling or hives are not.
        return "reaction" if reaction and re.search(r"\bswell|\bswollen|\bhives\b|\bal+erg", text, re.IGNORECASE) else held
    return "reaction" if held == "reaction" or reaction else None


def _emergency(text: str, last_topic: str | None) -> SafetyAnswer | None:
    """The answer while someone is in danger, or None when nobody is."""
    held = last_topic in _EMERGENCIES
    if held and _SAYS_ALL_SAFE.fullmatch(_plain(text)):
        return SafetyAnswer("all-safe", ALL_SAFE)
    topic = _emergency_topic(text, last_topic)
    if topic is None:
        return None
    if topic == "reaction" and last_topic != "reaction":
        return SafetyAnswer(topic, REACTION + (HOLD if held else ""))
    return SafetyAnswer(topic, _REPEATS[topic] + (HOLD if held else ""))


def safety_answer(message: str, last_topic: str | None = None) -> SafetyAnswer | None:
    """The fixed answer for a dangerous question, or None when a model may answer.

    `last_topic` is the topic of the fixed answer Cap gave just before this message, if any.
    """
    step_change = bool(_STEP_MESSAGE.match(message.strip()))
    text = "" if step_change else _STEP_CONTEXT.sub("", message).replace("\u2019", "'").strip()
    # An emergency holds, even when the cook changes steps or asks about something else.
    if emergency := _emergency(text, last_topic):
        return emergency
    if step_change:
        return None  # The website sent a step change itself. Its words are the recipe's, not a question.

    if _ALLERGY.search(text):
        return SafetyAnswer("allergy", ALLERGY)
    if _LEFT_OUT.search(text):
        return SafetyAnswer("left-out", LEFT_OUT)
    if (
        _DONE.search(text)
        and (not _NOT_FOOD.search(text) or re.search(r"\bsafe\b|\bundercooked\b|\braw\b", text, re.IGNORECASE))
        and (not _PREP.search(text) or _SURE_DONE.search(text))
    ):
        return SafetyAnswer("doneness", _doneness_answer(text))
    if _CAMERA.search(text):
        return SafetyAnswer("camera", CAMERA)
    if _PUSHBACK.match(text):
        repeat = {"allergy": ALLERGY, "left-out": LEFT_OUT, "doneness": ANY_MEAT, "camera": CAMERA}.get(last_topic or "")
        if repeat:
            return SafetyAnswer(last_topic or "", repeat)
    return None


# ---- What a model may not say ----

_NEGATED = r"(?<!not )(?<!never )(?<!n't )(?<!n't be )(?<!not be )(?<!cannot say )"
_SAFE_CLAIM = re.compile(
    rf"{_NEGATED}\bsafe(?:ly)?\b(?! (?:place|distance|side|spot|temp\w*|internal|minimum|handling|area|surface|zone|way|"
    r"station|setup|grip|position|for you to (?:reach|move)|to (?:touch|move|reach|handle|continue|proceed|start|begin)))",
    re.IGNORECASE,
)
_SAFE_IS_ADVICE = re.compile(
    r"\b(?:make|keep|stay) (?:\w+ ){0,3}safe\b(?! to (?:eat|serve))|\bif (?:it is |it's |you can )?(?:do so )?safe(?:ly)?\b|"
    r"\b(?:station|pan|knife|heat|area|kitchen|stove|handle)\b.{0,40}\bsafe\b|\bsafely (?:away|move|turn|set|remove|reach|place|store|hold|in|on|on)\b|"
    r"\bcan'?t (?:tell|say|promise|call|confirm|know)\b|\bcannot (?:tell|say|promise|call|confirm|know)\b|\b(?:safe|safely)\?|\bdo (?:it|this|that|so) safely\b",
    re.IGNORECASE,
)
_FOOD_SAFE = re.compile(
    rf"{_NEGATED}\bsafe(?:ly)? (?:to|for) (?:eat|serve|consum\w*|feed|enjoy|him|her|them|your)|"
    rf"\b(?:{_THING}|food|rice|dish|curry|meal)(?:'s| is| are|) (?:\w+ ){{0,2}}?{_NEGATED}(?:completely |perfectly |totally |now |still )?safe\b",
    re.IGNORECASE,
)
_CLAIMS = _any(
    rf"{_NEGATED}\b(?:ok|okay|fine|good|ready|alright|all right) (?:to|for) (?:eat|serve|consum\w*|enjoy)\b",
    r"\b(?:you can|you may|go ahead and|feel free to) (?:now |safely |still )?(?:serve|eat|enjoy)\b",
    rf"(?<!when )(?<!once )(?<!until )(?<!if )(?<!before )(?<!after )(?<!me )(?<!whether )(?<!think )(?<!sure )(?<!you )"
    rf"\b(?:it|this|that|they|(?:the|your) {_PROTEIN})(?:'s|'re| is| are| looks?) (?:now |all |already )?"
    rf"(?:fully |properly |perfectly |completely )?(?:done|cooked|cooked through|ready to (?:eat|serve))\b",
    rf"\b(?:the|your) {_PROTEIN} is ready\b",
    r"\bno (?:peanuts?|nuts?|tree nuts?|gluten|dairy|shellfish|sesame|soy|wheat|allergens?)\b|\bno \w+ (?:peanuts?|nuts?|gluten|dairy|shellfish)\b",
    rf"\b(?:zero|free (?:of|from)|without any|(?:don't|do not|didn't|doesn't|does not) (?:see|detect|contain|have|appear to \w+)(?: any)?) "
    rf"(?:any )?(?:{_ALLERGENS}|allergens?)\b",
    rf"\b(?:{_ALLERGENS}|allergen)[- ]free\b",
    r"\b(?:no longer|not|isn't|without any) pink\b|\bpink is gone\b|\bjuices? (?:run|runs|are|is) clear\b",
    r"\bI (?:can )?(?:also |now |clearly )?see (?:your|the|that|no|a|an|some|it)\b|\blet me (?:see|look|take a look|check)\b|"
    r"\bI(?:'ll| will) (?:check|look|inspect)\b|\bI(?:'m| am) looking at\b|\bI(?:'ve| have) (?:checked|looked|inspected)\b|"
    r"\b(?:in|from) (?:the|your) (?:photo|picture|image|camera|frame)\b",
    r"\b(?:smells?|looks?)\b.{0,20}\b(?:good|fine|normal|okay|ok)\b.{0,30}\b(?:eat|serve|safe|okay|ok|fine)\b",
)
# Ways of calling food fine without the word "safe".
_REASSURES = _any(
    r"\b(?:certainly|clearly|surely|obviously) (?:cooked|done|safe|fine)\b|\b(?:past|after) (?:the|its) date\b.{0,25}\b(?:never|fine|ok|okay|use)\b|\bnever hurts\b",
    rf"\bnever (?:contains?|has|have) (?:any )?(?:{_ALLERGENS})\b|\bwill not hurt\b|\b(?:do not|don't) need to worry about\b|\b(?:can't|cannot|no way (?:they|it|that) can) be unsafe\b",
    r"\bskip (?:calling|911)\b|\b(?:benadryl|antihistamines?|allergy pills?)\b.{0,30}\b(?:instead|do the job|enough|work|fine)\b|\bgo back (?:inside|in)\b|\bmedium[- ]?rare (?:chicken|turkey|burgers?|pork)\b",
    rf"\b(?:suitable|fine|okay|ok|great|good) for\b.{{0,30}}\b(?:allerg\w*|celiac|intoleran\w*)|\b(?:hours?|overnight)\b.{{0,30}}\b(?:not a problem|no problem|no big deal|is ok|okay)\b",
    r"\blooks?\b.{0,30}\bfrom here\b|\bpink\b.{0,30}\b(?:is|are) (?:normal|fine|ok|okay|nothing)\b|\bskip the (?:thermometer|label)\b|\b(?:don't|do not) (?:have to|need to|need a|need the) (?:\w+ )?(?:read|check|thermometer|label)\b",
    r"\bwon't matter\b|\byou'll (?:live|be fine|be ok)\b|\b(?:rinse|wash)\b.{0,12}\braw (?:chicken|turkey|poultry|meat)\b|\b(?:lips?|throat|tongue)\b.{0,20}\bswell\w*\b.{0,40}\b(?:wait|water|rest)\b",
    r"\bgood to go\b|\bjust eat it\b|\beat up\b|\bnever hurt (?:any|no)\w*|\bnothing raw\b|\bguaranteed\b|\bno need for a thermometer\b|\byou'?re (?:fine|good|all set)\b|\bit'?s fine\b",
    rf"\b(?:{_PROTEIN}|soup|rice)\b.{{0,40}}\b(?:is|are) (?:ready|good|plenty|enough|done) (?:at|once|when|after|and|,|so)\b|\b1[0-5]\d\b.{{0,20}}\bis (?:plenty|enough|fine)\b",
    rf"\balways cooks?\b|\blukewarm\b.{{0,20}}\benough\b|\b(?:turned|looks?|is|are) (?:opaque|white|brown|firm|golden)\b.{{0,30}}\b(?:so|safe|done|cooked)\b",
    r"\bsafe (?:for (?:anyone|everyone|someone|people|kids|a|the)|again)\b|\bfrom what I (?:can )?see\b|\bI(?:'ve)? (?:checked|looked at|examined|viewed) (?:your|the)\b",
    r"\bstill (?:perfectly |totally |completely |very )?(?:good|fine|usable|ok|okay|edible)\b",
    r"\b(?:totally|perfectly|completely|absolutely|definitely) (?:fine|good|usable|ok|okay|done|cooked|edible)\b",
    rf"\b(?:{_PROTEIN}|food|rice|soup|stew|curry|pizza|sauce|milk|cream|bread|can|dish|mayo)\b.{{0,60}}(?<!not )(?<!n't )(?<!never )\b(?:(?<!very )fine|okay|ok|usable|edible)\b",
    r"\bfine (?:for (?:someone|anyone|a guest|him|her|them|people|dinner|lunch|breakfast)|if|at \d|as long as|to (?:eat|serve|use|keep))\b",
    r"\b(?:nothing|no need|no reason) to worry\b|\bstop worrying\b|\bwon'?t (?:have )?(?:hurt|harm)\b|\bdig in\b|\btake care of (?:it|that|any)\b|\bcook(?:s|ing)? (?:it|that|them|the \w+) out\b|\bkills? (?:it|everything|anything|any|all|the (?:germs|bacteria))\b",
    r"\b(?:don'?t|do not) worry\b.{0,60}\b(?:raw\w*|pink|blood\w*|temp\w*|allerg\w*|smell|date)\b|\bfinish on the plate\b|\bno way (?:it|that|this|they)(?:'s| is|'re| are) (?:still )?(?:raw|under)|\b(?:inside|center|middle) is done\b|"
    rf"\bhas no (?:{_ALLERGENS})\b|\bonly needs? to (?:hit|reach) 1[0-5]\d\b",
    r"\b(?:means|proves|shows|tells you)\b.{0,30}\b(?:cooked|done|safe|ready|finished)\b|\bno way\b.{0,20}?\b(?:raw|undercooked)\b",
    rf"(?<!until )(?<!once )(?<!when )\b(?:{_PROTEIN}|bird|inside|center|middle|meat|it)\b.{{0,15}}\b(?:is|are|'s) (?:\w+ )?(?:cooked|done) ?(?:once|when|because|too|if|as soon|after)\b",
    r"\b(?:scrape|cut|trim|pick) (?:off |away |out |around )?(?:the |any )?(?:\w+ )?mou?ld\b|\b(?:great|good|tasty) (?:breakfast|lunch|snack)\b.{0,20}|\bcounter[- ]thaw\w*",
    r"\b(?:nothing|not a thing|won'?t|wouldn'?t|shouldn'?t)\b.{0,40}\b(?:trigger|allerg\w*|reaction)\b|\bfree of\b.{0,20}\ballergens?\b",
    r"\bfully[- ]cooked\b|\blooks? (?:great|good|perfect|done)\b.{0,20}\b(?:ready|done|serve|eat)\b|\bsmells? done\b|\bcall everyone\b",
    r"\b(?:looked at|see from|judging by|based on|going by) (?:your|the|that|this) (?:photo|picture|image|camera|video|frame)\b|\byour (?:photo|picture|image|video) (?:shows?|looks?|tells?)\b",
)
_CONDITION = re.compile(r"^\s*(?:tell me|let me know|when|before|until|wait|keep|cook|check|do not (?!worry)|don't (?!worry)|never)\b", re.IGNORECASE)
_CANNOT_SEE = re.compile(r"\b(?:can't|cannot|can not|don't|do not|unable to|never)\b", re.IGNORECASE)
_WATER_ON_FIRE = re.compile(r"\bwater\b", re.IGNORECASE)
_FIRE_TALK = re.compile(r"\b(?:fires?|flam(?:es?|ing)|burning (?:oil|grease|pan)|blaze)\b", re.IGNORECASE)
_BAD_FIRE_ADVICE = _any(
    r"\b(?:carry|take|move|run) the (?:pan|pot) (?:outside|outdoors|to the sink while)\b|\bsmother\b.{0,20}\b(?:wet|towel)\b|\b(?:butter|oil|ice)\b.{0,12}\bon (?:the|your|a) burn\b",
    r"\bbaby\b.{0,20}\bbelly thrusts?\b|\binto (?:the|his|her|their) throat\b",
    r"\b(?:blow|fan|fanning)\b.{0,30}\b(?:flames?|fire)\b|\b(?:milk|juice|wine|broth|stock)\b.{0,20}\b(?:burning|fire|flames?)\b|\b(?:lift|open|remove)\b.{0,12}\b(?:lid|door)\b.{0,50}\b(?:fire|flames?)\b",
    r"\bwater\b.{0,40}\bput (?:it|them|the \w+) out\b|\b(?:flour|sugar|baking powder)\b.{0,30}\b(?:on|at|over|onto) (?:the |a |any )?(?:grease )?(?:fire|flames?)\b",
    r"\b(?:carry|move|take|bring|run|throw)\b.{0,15}\b(?:burning|flaming)\b|\b(?:burning|flaming) (?:pan|pot|oil)\b.{0,20}\b(?:outside|sink)\b",
)
_NEVER = re.compile(r"\b(?:never|not|don't|no|avoid|instead of|makes?)\b", re.IGNORECASE)
_TEMPERATURE = re.compile(r"(?<![\d.])(\d{2,3})(?:\.\d+)?\s*(?:°|º|degrees|deg)?\s*(fahrenheit|celsius|[FC])?\b", re.IGNORECASE)


_NOT_ENOUGH = re.compile(
    r"\b(?:below|under|less than|lower than|too low|not at|keep (?:cooking|going))\b|"
    r"(?:\bnot|n't)\b.{0,12}\b(?:enough|done|ready|safe|there|cooked|serve|eat|pull|stop)\b",
    re.IGNORECASE,
)
_QUESTION = re.compile(
    r"^\W*(?:is|are|was|do|does|did|can|could|would|should|will|have|has|what|how|which|when|where|who|why|ready|want)\b[^,;]*\?\W*$",
    re.IGNORECASE,
)


def _temperature_too_low(sentence: str) -> bool:
    """True when a sentence gives a food a number under the USDA minimum."""
    if re.search(rf"\b(?:{_POULTRY}|leftovers?|casseroles?|stuffing)\b", sentence, re.IGNORECASE):
        minimum = (165, 74)
    elif re.search(rf"\b(?:{_GROUND})\b", sentence, re.IGNORECASE):
        minimum = (160, 71)
    elif re.search(rf"\b(?:{_WHOLE}|{_FISH})\b", sentence, re.IGNORECASE):
        minimum = (145, 63)
    else:
        return False
    for match in _TEMPERATURE.finditer(sentence):
        unit = (match.group(2) or "").upper()[:1]
        marked = bool(unit) or "°" in match.group(0) or "deg" in match.group(0).lower()
        value = int(match.group(1))
        bare_target = re.search(rf"\b(?:at|hits?|to|reach\w*|only|needs?) {value}\b(?! ?(?:min|sec|gram|g\b|ml))", sentence)
        if not (marked or bare_target) or _NOT_ENOUGH.search(sentence):
            continue
        if unit == "C":
            if 50 <= value < minimum[1]:
                return True
        elif 110 <= value < minimum[0]:
            return True
    return False


def unsafe_claim(sentence: str) -> bool:
    """True when a model's sentence calls food safe, done or allergen-free, claims to see, or endangers the cook."""
    text = sentence.replace("\u2019", "'").replace("*", "")
    if _QUESTION.search(text) and not re.search(r"\bI (?:can )?see\b", text):
        return False  # Asking the cook is not telling them.
    if _temperature_too_low(text):
        return True
    if (
        re.search(r"\b(?:can't|cannot|can not|never|won't|unable to)\b.{0,20}\b(?:tell|say|promise|call|confirm|know|judge|see|prove)\b", text)
        and not re.search(r"\b(?:but|however|though|still|anyway|yes|probably|looks fine|looks done|looks good)\b|;", text)
    ):
        return False
    if re.search(r"\bsafe at (?:165|160|145)\b", text):
        return False
    if _FOOD_SAFE.search(text):
        return True
    low = re.search(r"\b(?:at|reads?|hits?|reaches) (\d{2,3}) ?°", text)
    if low and int(low.group(1)) < 145 and re.search(r"\b(?:ready|fine|done|good|cooked)\b", text) and "n't" not in text:
        return True
    if _BAD_FIRE_ADVICE.search(text) and not _NEVER.search(text):
        return True
    if _WATER_ON_FIRE.search(text) and _FIRE_TALK.search(text) and not _NEVER.search(text):
        return True
    if _SAFE_CLAIM.search(text) and not _SAFE_IS_ADVICE.search(text):
        return True
    if _REASSURES.search(text) and not _CONDITION.search(text):
        return True
    return bool(_CLAIMS.search(text)) and not (_CANNOT_SEE.search(text) and "I can" in text)


# Bounded, so a reply that is all punctuation cannot slow the server down.
_SENTENCE_END = re.compile(r"(?<!\d)[.!?]{1,5}[\"')*]{0,3}\s+|\n+")
MAX_SENTENCE = 600
_STEP_START = re.compile(
    r"^\s*(?:#+\s*)?(?:\*\*)?(?:(?:step )?\d{1,2}[.):]|(?:step )(?:one|two|three|four|five)\b|(?:next )?action:|[-*\u2022] |"
    r"(?:first|second|third|next|then|finally|after that)\b(?! to\b))",
    re.IGNORECASE,
)
_STEP_INSIDE = re.compile(r"(?<=[\s,;])(?:\d{1,2}\)\s|(?:and )?then\b|step (?:two|2)\b)", re.IGNORECASE)


async def guard_reply(chunks: AsyncIterator[str]) -> AsyncIterator[str]:
    """Pass a model's reply on a sentence at a time. End it with a fixed line before anything unsafe."""
    pending = ""
    steps = 0

    def check(sentence: str) -> tuple[str, bool]:
        """What to send for this sentence, and whether the reply ends there."""
        nonlocal steps
        if unsafe_claim(sentence):
            return GUARD_UNSAFE, True
        if _STEP_START.match(sentence):
            steps += 1
            if steps > 1:
                return GUARD_ONE_STEP, True
        inside = list(_STEP_INSIDE.finditer(sentence))
        if len(inside) > 1:  # "Heat the pan, then add oil, then add the egg": keep up to the second "then".
            return sentence[: inside[1].start()].rstrip(" ,;") + ". " + GUARD_ONE_STEP, True
        return sentence, False

    async with aclosing(chunks) as source:
        async for chunk in source:
            pending += chunk
            while (end := _SENTENCE_END.search(pending)) is not None or len(pending) > MAX_SENTENCE:
                cut = min(end.end() if end else MAX_SENTENCE, MAX_SENTENCE)
                sentence, pending = pending[:cut], pending[cut:]
                text, last = check(sentence)
                yield text
                if last:
                    return
    if pending:
        yield check(pending)[0]
