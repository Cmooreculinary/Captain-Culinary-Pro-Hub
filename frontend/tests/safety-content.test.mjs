// Guard: a typo in a safety number or a missing allergen fails the build.
import { after, test } from "node:test";
import assert from "node:assert/strict";

import { close, load } from "./helpers/app.mjs";

after(close);

// Source: FDA "Safe Food Handling", Safe Minimum Internal Temperatures (www.fda.gov, read Dec 30, 2026).
// Poultry 165; ground meat 160; beef, pork, veal and lamb chops, roasts and steaks 145 with a 3 minute rest; fin fish 145.
const temperatures = {
  bourguignon: 145,
  carbonara: 145,
  ramen: 160,
  curry: 165,
  "ginger-salmon": 145,
  "clam-chowder": 145,
  "baked-cod": 145,
  "texas-chili": 145,
};

// Dishes with no meat or fish temperature step. A new dish must be listed here or in the table above.
const noTemperatureStep = ["bechamel", "risotto", "garlic-shrimp", "skillet-cornbread", "choux-puffs", "honeyed-dates", "veloute"];

const dishes = async () => (await load("/src/content/dishes.ts")).dishes;
const classes = async () => (await load("/src/content/classes.ts")).classes;
const temperatureSteps = (steps) => steps.filter((step) => step.title === "Temperature check");

for (const [id, degrees] of Object.entries(temperatures)) {
  test(`${id}: temperature check gives ${degrees}°F and what to do below it`, async () => {
    const dish = (await dishes()).find((item) => item.id === id);
    assert.ok(dish, `missing dish ${id}`);
    const checks = temperatureSteps(dish.steps);
    assert.equal(checks.length, 1);
    const { detail } = checks[0];
    assert.ok(detail.includes(`${degrees}°F`), detail);
    assert.deepEqual(detail.match(/\d+\s*°F/g), [`${degrees}°F`]);
    assert.match(detail, /If it reads lower/);
  });
}

test("every dish is accounted for", async () => {
  const ids = (await dishes()).map((dish) => dish.id).sort();
  assert.equal(ids.length, 15);
  assert.deepEqual(ids, [...Object.keys(temperatures), ...noTemperatureStep].sort());
});

test("a temperature check and a thermometer always go together", async () => {
  for (const dish of await dishes()) {
    const hasCheck = temperatureSteps(dish.steps).length > 0;
    const hasThermometer = dish.ingredients.some((item) => /thermometer/i.test(item));
    assert.equal(hasThermometer, hasCheck, dish.id);
  }
});

test("steak walkthrough: number, clean hands, clean plate and rest", async () => {
  const { steakSteps } = await load("/src/program.ts");
  const at = (title) => steakSteps.findIndex((step) => step.title === title);
  const check = at("Temperature check");
  assert.ok(check >= 0);
  assert.ok(steakSteps[check].detail.includes("145°F"), steakSteps[check].detail);
  assert.match(steakSteps[check].detail, /If it reads lower/);
  assert.ok(at("Searing the Steak") >= 0);
  assert.ok(at("Wash again") > at("Searing the Steak"));
  assert.ok(at("Wash again") < check);
  assert.match(steakSteps[at("Rest the steak")].action, /clean.*plate/);
  const rest = steakSteps.findIndex((step, index) => index > check && /\bleave\b.*\brest\b/i.test(step.action) && step.seconds >= 180);
  assert.ok(rest > check, "no timed step after the temperature check tells the cook to leave the steak to rest");
  const slices = steakSteps.flatMap((step, index) => (/\bslic/i.test(`${step.title} ${step.action} ${step.detail}`) ? [index] : []));
  assert.ok(slices.length > 0 && slices.every((index) => index > rest), `slice steps ${slices}, rest step ${rest}`);
});

test("every hand-wash step is 20 seconds, said and timed", async () => {
  const { steakSteps } = await load("/src/program.ts");
  const walkthroughs = [["steak", steakSteps], ...(await dishes()).map((dish) => [dish.id, dish.steps])];
  const aboutHands = /\bwash\b.*\bhands\b|\bhands\b.*\bwash|^wash again$/i;
  for (const [id, steps] of walkthroughs) {
    const washes = steps.filter((step) => aboutHands.test(step.title) || aboutHands.test(step.action));
    assert.ok(washes.length > 0, `${id} has no hand-wash step`);
    for (const step of washes) {
      assert.ok(step.action.includes("20 seconds"), `${id}: ${step.action}`);
      assert.equal(step.seconds, 20, `${id}: ${step.title}`);
    }
  }
});

test("a steak hand-wash asks for one action", async () => {
  const { steakSteps } = await load("/src/program.ts");
  assert.doesNotMatch(steakSteps[1].action, /, then/);
  for (const step of steakSteps.filter((item) => /wash/i.test(item.title))) assert.equal(step.detail, "Tell me when they are clean and dry.");
});

test("a reading or color that is not there yet asks for one thing next", async () => {
  const { steakSteps } = await load("/src/program.ts");
  const details = [steakSteps, ...(await dishes()).map((dish) => dish.steps)].flat().map((step) => step.detail);
  for (const detail of details) assert.doesNotMatch(detail, /keep cooking and/i);
});

test("shrimp: the color check says what to look for and what to do when it is not there", async () => {
  const shrimp = (await dishes()).find((dish) => dish.id === "garlic-shrimp");
  const check = shrimp.steps.find((step) => step.title === "Check the color");
  assert.ok(check);
  // FDA "Safe Food Handling": shrimp, lobster and crabs are done when the flesh is pearly and opaque.
  assert.equal(check.detail, "We are looking for flesh that is pearly or white and opaque all the way through. If any is gray or see-through, keep cooking. Tell me what you see.");
});

test("food-safety class states every temperature", async () => {
  const bodies = (await classes()).flatMap((item) => item.sections.map((section) => section.body));
  const body = bodies.find((text) => text.startsWith("Your thermometer reading decides, not color."));
  assert.ok(body);
  for (const line of [
    "Poultry, including ground: 165°F",
    "Ground beef, pork, veal and lamb: 160°F",
    "145°F with a 3 minute rest",
    "Fish: 145°F",
    "Egg dishes: 160°F",
    "Leftovers and casseroles: 165°F",
  ]) {
    assert.ok(body.includes(line), line);
  }
});

// [word in an ingredient, allergen the note must name]. The nut's own name also counts for a tree nut.
const allergenRules = [
  [/peanut/i, "peanut"],
  ...["almond", "walnut", "pecan", "cashew", "pistachio", "hazelnut", "pine nut"].map((nut) => [new RegExp(nut, "i"), "tree nuts", nut]),
  [/tahini|sesame/i, "sesame"],
  [/fish sauce|anchov|salmon|cod|worcestershire/i, "fish"],
  [/panko|flour|bread|pasta|spaghetti|noodle|cracker|soy sauce/i, "wheat"],
  [/mayonnaise|\begg/i, "egg"],
  [/crab|shrimp|lobster|clam|oyster|mussel/i, "shellfish"],
  [/tofu|soy|miso|edamame/i, "soy"],
  [/milk|butter|cream|cheese|yogurt|pecorino|parmesan|parmigiano/i, "milk"],
];

test("every dish names the allergens in its ingredients", async () => {
  const gaps = [];
  for (const dish of await dishes()) {
    for (const item of dish.ingredients) {
      for (const [word, allergen, ownName] of allergenRules) {
        // "shellfish" may carry its kind, e.g. "crustacean shellfish"; a tree nut may be named itself.
        const named = dish.allergens.some((name) => {
          if (allergen === "shellfish") return name.includes(allergen);
          return name === allergen || (ownName !== undefined && name.includes(ownName));
        });
        if (word.test(item) && !named) gaps.push(`${dish.id}: "${item}" needs ${allergen} (note: ${dish.allergens.join(", ") || "empty"})`);
      }
    }
  }
  assert.deepEqual(gaps, []);
});

test("every quiz answer points at one of its options", async () => {
  for (const item of await classes()) {
    for (const question of item.quiz) {
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, `${item.id}: ${question.prompt}`);
    }
  }
});

test("raw batter and raw dough are not for tasting", async () => {
  const all = await dishes();
  const details = (id) => all.find((dish) => dish.id === id).steps.map((step) => step.detail).join("\n");
  assert.ok(details("skillet-cornbread").includes("Do not taste the raw batter."));
  assert.ok(details("choux-puffs").includes("Do not taste the raw dough."));
});
