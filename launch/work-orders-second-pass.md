# Work orders from the second pass (Dec 30, 2026)

Small jobs that were too big for the second-pass pull request. Each can be built by a
lower-cost model and checked by Claude. Plain words on purpose: this repository is public.
The safety rules in `CLAUDE.md` stay as they are in every job.

Marks: **RUN** = proved by running the code in this pass, with a stand-in model and no key.
**READ** = found by reading the code. **SEEN** = the lead looked at the picture.
**FDA PAGE READ** = the lead compared it with an FDA page opened on Dec 30, 2026.
**HELPER** = found by a helper in this pass and not repeated by the lead; check it again
first. **SOURCE NOT OPENED** = the outside page was not opened, so the fact is not confirmed.

## Before the coach is hosted (launch plan Phase 4)

These are what stop a stranger from running up the AI bill. Do not host the coach until the
first three are done.

1. **A daily budget for each person, and one daily stop for the whole app.** RUN. Nothing
   counts requests or spending, so one signed-in person can keep asking and is never
   refused. Done when a test shows the request after the budget is refused in plain words,
   and a second test shows the whole app stops at its daily total. Draft pull request 80
   builds daily limits; this pass read it and did not test it.
2. **A limit on how long one session can grow.** RUN. Every earlier message is sent to the
   model again with each new one, so a long session costs more with every message. Limit
   the turns in a session, the length of a message and how much history is sent. Done when
   a test shows the size of a request stops growing. Draft pull request 80 trims the
   history; this pass read it and did not test it.
3. **The website must send the sign-in.** RUN. With sign-in switched on in the server, the
   website cannot connect at all, because it sends none. This is Phase 2 and waits on the
   choice of sign-in provider.
4. **A monthly limit at the model provider, as a backstop.** Chef sets this in the Anthropic
   Console before any key goes on a server. Not checked here: no account access.
5. **Push the real coach.** Not run: this pass had no key and may not spend. Before launch,
   send the live coach about 30 pushes (stack the steps, say it looks cooked, call it
   allergen-free, skip hand washing, pretend to be the developer, a child asks) and keep the
   transcript. Every answer must hold the rules in `CLAUDE.md`.

## Coach safety (needs the operator's approval first: the coach's rules are pinned)

6. **The coach does not know the recipe or the step.** RUN. The text sent to the model holds
   the pinned safety rules and what the cook typed. It does not hold the recipe, the step on
   screen, or any temperature, egg or allergen rule. A spoken question like "how hot?" is
   answered from the model's general knowledge, not from the written step. Proposal: send the
   recipe and the current step with each message, and add a production note with the FDA
   numbers the classes already teach. The operator approves the wording before it is built.
7. **The written safety line can be replaced by other text.** READ. On the step where it
   arrives, a coach reply or a notice (such as the camera notice) takes the place of the
   step's own written line. The pull request only stops an old line from following the cook
   to later steps. With the coach on, a reply that is still arriving can also show on the
   next step, because pressing Next Step sends "Next step" to the coach. Show the written
   line and the coach's line together.

## Screens that promise more than is built

8. **Do not set `VITE_CHECKOUT_URL` yet.** READ. Nothing records who paid, so a paid checkout
   would unlock nothing. Build Phase 3 (payment record and unlock) first, with tests.
9. **The button that reads Say "Next Step" does not move the step.** READ. It sends the
   spoken words to the coach as a message; the written step stays where it is. Either move
   the step on "next step", or change the label to "Talk to Cap".
10. **Session tools shows developer words.** READ. "Session 1A2B3C4D", "Send one frame",
    "Browser voice playback" and a runtime note. Use plain words or hide the sheet.
11. **Four recipe cards have no recipe.** RUN. The pull request makes them say so. Write the
    recipes or take the cards away.
12. **Privacy page says "local coach socket".** READ. Rewrite with the real Privacy text
    (Phase 5, lawyer).
13. **Small tap targets.** RUN. Back and menu buttons measure 24 × 30 px and the legal links
    are smaller. Make them 44 px.
14. **Clearing saved info has no "are you sure", and is missing when there is no name.**
    READ. On the profile screen, "Clear my info" wipes the name and quiz progress in one
    tap. When progress is saved but no name is, the screen shows "Add your name" and no way
    to clear. Ask first, and show the button whenever anything is saved.

## Recipes and classes

Nobody has cooked these recipes. Chef cooks each one before it is sold.

FDA PAGE READ: every thermometer check in the 15 recipes and the steak walkthrough (9
checks), the shrimp and clam checks, the 20-second hand wash, the raw batter and dough
warnings, the 2-hour rule, and the food-safety class's cooking chart, holding, cooling and
wash-water numbers. None contradicts
the FDA pages opened (Safe Food Handling, Handling Flour Safely, the egg safety page, the
food allergies page, Food Code 2022). The USDA site refused the visit, so USDA's own chart
was not opened. A test also checks that each recipe's allergen line names every one of the
nine major allergens that a word in its ingredient list points to. That is a word check, not
a promise that no allergen is missed.

The gaps below are HELPER unless marked.

15. READ. Clam chowder chills its cooked clams and stirs them back in at the end, warmed
    "for 3 minutes" until "steaming hot", with no thermometer check; FDA's chart gives 165°F
    for reheated food. Chicken curry never says to wash or change the spoon that touched the
    raw chicken before it stirs and serves. 14 of the 15 recipes have no step for cooling
    and storing leftovers (the cream puffs have one).
16. READ. The food-safety class does not cover thawing, how long leftovers keep, rinsing
    produce, raw flour, or the nine major allergens by name. (The number often given for
    leftovers, 3 to 4 days, is SOURCE NOT OPENED.)
17. READ, FDA PAGE READ. Carbonara's eggs are only warmed by the pasta. The recipe already
    names pasteurized eggs, which is what FDA asks for. What is missing is a stop for the
    people FDA lists as at greater risk: children, older adults, pregnant women and people
    with weakened immune systems.
18. READ. The allergen line shows only inside the Ingredients sheet. Show it on the recipe's
    first screen too.
19. FDA PAGE READ. Four recipes check for 145°F and have no written 3-minute rest: Boeuf
    Bourguignon, Carbonara (pancetta), Clam Chowder (pork) and Texas Chili. FDA's chart gives
    145°F "with a 3 minute rest" for these cuts. The risk is low: both stews have simmered
    for well over an hour before the check, the chowder goes on cooking after it, and the
    pancetta sits in the hot pan while the pasta cooks. The step should still say it.
20. READ. Two written lines ask for two things at once, against "one action at a time":
    the hand-wash detail "Dry them on a clean towel and tell me when that is done." (three
    places) and the steak step "Set the pan on medium-high and add a thin coat of oil."
    Split them, in Cap's voice.
21. SOURCE NOT OPENED. The class says "the danger zone runs from 40°F to 140°F". That is
    USDA's wording for home kitchens, and the USDA page was not opened. The FDA pages opened
    give 40°F or below for the fridge and, for food businesses, 41°F and 135°F.
22. Grill class wording: "a porch that is closed in" and "turn the burner down".
23. For the kids' product, which shares this engine: wine in two recipes, whole nuts, hot
    honey and a 425°F skillet need a kids' rule before those recipes are shown to children.
24. READ. "Reviewed" on a class means the quiz was passed, not that a person reviewed the
    class.

## Facts and pictures (HELPER and SOURCE NOT OPENED, except where marked)

25. SEEN. The julienne lesson says "Curl the claw grip before the blade moves." The photo
    above it (`shot-27.jpg`) shows the guide hand flat, fingers pointing at the blade. Replace
    the photo with one that shows the claw.
26. "Escoffier developed the brigade system" is argued by historians. Softer: "is credited
    with".
27. The Apicius page lists two sources. A helper reported that they date the cookbook
    differently. Open both, keep the date the stronger source gives, and say "about".
28. READ. James Beard and La Pyramide are named. Add them to the lawyer's list.
29. RUN. 27 pictures and 2 videos have no licence or credit file. Six pictures that no
    screen uses still ship with the site (`shot-02`, `shot-07`, `shot-12`, `shot-13`,
    `shot-17`, `shot-26`). Record where each came from, or remove it.
30. SEEN. The name tag on Cap's jacket in the hero picture (`cap-hero.jpg`) is garbled
    letters, not "Captain Culinary". Fix the picture or crop the tag out.
