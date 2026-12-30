import { coachAvailable } from "./coach";
import type { Question, Step } from "./content/types";
import { media } from "./media";

export const PRICE = "$199";

// Enrollment stays closed until a hosted https checkout page is configured.
const configuredCheckout = import.meta.env.VITE_CHECKOUT_URL?.trim() || "";
export const checkoutUrl = configuredCheckout.startsWith("https://") ? configuredCheckout : "";

export const lesson = {
  title: "Mastering the Julienne Cut",
  detail: "The claw grip, a stable board, and matchsticks that match.",
};

export const recipes = [
  {
    id: "ramen",
    title: "Spicy Miso Ramen",
    time: "55 min",
    level: "Expert",
    image: media.ramen,
    picked: true,
  },
  {
    id: "pasta",
    title: "Truffle Pasta",
    time: "20 min",
    level: "Intermediate",
    image: media.pasta,
    picked: true,
  },
  {
    id: "toast",
    title: "Avocado Toast",
    time: "10 min",
    level: "Easy",
    image: media.toast,
    picked: true,
  },
  {
    id: "risotto",
    title: "Golden Risotto",
    time: "40 min",
    level: "Intermediate",
    image: media.risotto,
    picked: false,
  },
  {
    id: "burger",
    title: "Classic Burger",
    time: "25 min",
    level: "Easy",
    image: media.burger,
    picked: false,
  },
  {
    id: "salad",
    title: "Super Green Salad",
    time: "15 min",
    level: "Easy",
    image: media.salad,
    picked: false,
  },
  {
    id: "curry",
    title: "Spicy Chicken Curry",
    time: "75 min",
    level: "Hard",
    image: media.curry,
    picked: false,
  },
] as const;

export type RecipeId = (typeof recipes)[number]["id"];

export const steakSteps: Step[] = [
  {
    title: "Clear the station",
    action: "Clear a dry space beside the burner, Chef.",
    detail: "Tell me when the counter is clear.",
    insight: "We start with the station. One check, then we move.",
  },
  {
    title: "Hands and towel",
    action: "Wash your hands, then set a dry towel by the board.",
    detail: "Tell me when that is done.",
    insight: "Dry hands hold a pan. Wet hands slip.",
  },
  {
    title: "Heat the pan",
    action: "Set the pan on medium-high and add a thin coat of oil.",
    detail: "Leave it there. Tell me what the oil looks like.",
    insight: "Look for a shimmer across the oil. Tell me when you see it.",
  },
  {
    title: "Searing the Steak",
    action: "Place the steak in the hot pan.",
    detail: "Lay it away from you so the oil does not splash. Then stop.",
    insight: "Wait for the oil to shimmer before the meat goes in. That is how you build a crust.",
  },
  {
    title: "Wash again",
    action: "Wash your hands with soap for 20 seconds.",
    detail: "Dry them on a clean towel and tell me when that is done.",
    seconds: 20,
    insight: "You handled raw meat. Clean hands before the next task.",
  },
  {
    title: "Hands off",
    action: "Leave the steak alone.",
    detail: "Tell me when the timer is up.",
    seconds: 150,
    insight: "Moving it now tears the crust. Wait, then tell me the time.",
  },
  {
    title: "Check your side",
    action: "Lift one edge and tell me the color you see.",
    detail: "I will not call it done from here. You are my eyes.",
    insight: "Tell me what you see, Chef. Deep brown is the cue to turn it.",
  },
  {
    title: "Turn once",
    action: "Turn the steak once, away from you.",
    detail: "Then leave it. Tell me when it is down.",
    insight: "One turn. No pressing.",
  },
  {
    title: "Second side",
    action: "Leave the second side untouched.",
    detail: "Tell me when three minutes are up.",
    seconds: 180,
    insight: "Same rule. Hands off until you call the time.",
  },
  {
    title: "Temperature check",
    action: "Take the temperature in the center and read it to me.",
    detail: "We are looking for at least 145°F. Below that, it goes back on the heat.",
    insight: "Your thermometer is the check. Tell me the number.",
  },
  {
    title: "Kill the heat",
    action: "Turn off the burner.",
    detail: "Tell me when it is off.",
    insight: "The pan stays very hot after the flame is gone. Leave the handle turned in.",
  },
  {
    title: "Rest the steak",
    action: "Move the steak to a clean, warm plate.",
    detail: "Use clean tongs. Tell me when it is on the plate.",
    insight: "Rest comes next. We do not slice yet.",
  },
  {
    title: "Rest timer",
    action: "Leave it to rest.",
    detail: "Tell me when five minutes have passed.",
    seconds: 300,
    insight: "Resting keeps the juices in the meat. Wait for your timer.",
  },
  {
    title: "Slice",
    action: "Slice across the grain, one slice.",
    detail: "Show yourself the inside, then tell me what you see.",
    insight: "One slice. Then tell me the color in the center.",
  },
];

/** Recipes have no written walkthrough. Set the station, then live coaching takes over, if it is on. */
export function recipeSteps(title: string, live: boolean = coachAvailable): Step[] {
  return [
    ...steakSteps.slice(0, 2),
    live
      ? {
          title: "Call the board",
          action: `Tell Cap what you have for the ${title}.`,
          detail: "Live coaching picks up from here, one action at a time.",
          insight: "Start with one ingredient, Chef. What is on the board?",
        }
      : {
          title: "No written steps yet",
          action: "Pick a recipe with full steps, Chef.",
          detail: "Live coaching is not switched on yet, so this one stops here.",
          insight: "Your station is set, Chef. That work carries to the next dish.",
        },
  ];
}

export const curriculum = [
  {
    icon: "content_cut",
    title: "Foundation & Knife Skills",
    weeks: "Weeks 1–4",
    detail: "Claw grip, essential cuts, and a clean mise en place.",
  },
  {
    icon: "soup_kitchen",
    title: "The Saucier",
    weeks: "Weeks 5–8",
    detail: "Mother sauces, stocks, and reductions.",
  },
  {
    icon: "skillet",
    title: "Proteins & Heat",
    weeks: "Weeks 9–12",
    detail: "Butchery basics, searing, roasting, and gentle heat.",
  },
  {
    icon: "cake",
    title: "Plating & Pastry",
    weeks: "Weeks 13–16",
    detail: "Composition, doughs, and chocolate work.",
  },
];

export const quiz: Question[] = [
  {
    prompt: "Before the first cut, what do you confirm?",
    options: ["The board is wet", "The station is clear and the towel is dry", "The oven is on broil"],
    answer: 1,
    why: "A clear station and a dry towel come before any cutting.",
  },
  {
    prompt: "The claw grip keeps fingers safe by…",
    options: ["Curling fingertips under", "Pointing fingers at the blade", "Holding the food in the air"],
    answer: 0,
    why: "Curled fingertips stay out of the path of the edge.",
  },
  {
    prompt: "A julienne stick in this lesson is about…",
    options: ["3 mm × 3 mm × 5 cm", "1 inch cubes", "Paper-thin sheets"],
    answer: 0,
    why: "Julienne is a thin, even matchstick.",
  },
  {
    prompt: "If the board slides, you…",
    options: ["Cut faster", "Stop and reset the damp towel", "Lift the board while cutting"],
    answer: 1,
    why: "A damp towel under the board stops the slide.",
  },
  {
    prompt: "Cap can judge doneness from the camera.",
    options: ["Yes, the frame is enough", "No. Tell Cap what you see and the temperature"],
    answer: 1,
    why: "Cap cannot see your food. Your thermometer and your eyes decide.",
  },
];
