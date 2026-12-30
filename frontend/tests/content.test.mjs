import assert from "node:assert/strict";
import { test } from "node:test";

import { load } from "./load.mjs";

const [content, program] = await load("/src/content/dishes.ts", "/src/program.ts");
const recipes = [...content.dishes, { id: "steak", steps: program.steakSteps }];

const text = (step) => `${step.action} ${step.detail}`;
const isBurnerOff = (step) => /^Turn off (the|every|the rice) burner/.test(step.action);
const isOvenOff = (step) => step.action === "Turn off the oven.";
const usesStove = (step) =>
  !isBurnerOff(step) &&
  /\b(medium-high|medium-low|medium|low) heat\b|\b(over|on) (low|medium)|to a boil|boiling water|burner to/i.test(text(step));
const lightsOven = (step) => /Set the oven to \d/.test(step.action);

function index(id, fragment) {
  const found = recipes.find((recipe) => recipe.id === id).steps.findIndex((step) => step.action.includes(fragment));
  assert.notEqual(found, -1, `${id}: no step "${fragment}"`);
  return found;
}

test("heat that is lit is later turned off, stove and oven separately", () => {
  for (const { id, steps } of recipes) {
    for (const [name, lit, off] of [["burner", usesStove, isBurnerOff], ["oven", lightsOven, isOvenOff]]) {
      const lastLit = steps.findLastIndex(lit);
      if (lastLit >= 0) assert.ok(steps.findLastIndex(off) > lastLit, `${id}: ${name} left on after step ${lastLit + 1}`);
    }
  }
});

// Each separate heat source: [recipe, off action, after this step, before this step (or the end)].
const shutoffs = [
  ["steak", "Turn off the burner.", "Take the temperature", "Move the steak"],
  ["bourguignon", "Turn off the burner.", "Put the lid on", "into the oven"],
  ["bourguignon", "Turn off the burner.", "salt over the skillet", "Stir the mushrooms"],
  ["bourguignon", "Turn off the oven.", "Take the temperature", "Remove the two bay"],
  ["bechamel", "Turn off every burner.", "draw a finger line"],
  ["veloute", "Turn off every burner.", "Taste the sauce"],
  ["carbonara", "Turn off the burner under the skillet.", "read me its temperature", "Add the salt"],
  ["carbonara", "Turn off the burner.", "Lift the spaghetti", "Let the skillet sit"],
  ["risotto", "Turn off every burner.", "Taste a few grains", "Beat in the last butter"],
  ["ramen", "Turn off the burner.", "into ice water", "Peel the eggs"],
  ["ramen", "Turn off every burner.", "Drain the noodles", "Ladle the soup"],
  ["curry", "Turn off the rice burner.", "Cover the rice", "Cut the chicken"],
  ["curry", "Turn off the burner.", "read me the number", "Spoon the curry"],
  ["garlic-shrimp", "Turn off the rice burner.", "Cover the rice", "Mince all"],
  ["garlic-shrimp", "Turn off the burner.", "Cut into the thickest shrimp", "Spoon the rice"],
  ["clam-chowder", "Turn off the burner.", "Lift the opened clams", "Pour the broth"],
  ["clam-chowder", "Turn off the burner.", "Add salt a pinch"],
  ["baked-cod", "Turn off the burner.", "Melt the butter", "Crush the crackers"],
  ["baked-cod", "Turn off the oven.", "read me the number", "Lift portions"],
  ["ginger-salmon", "Turn off the oven.", "read me the number", "Move the salmon"],
  ["texas-chili", "Turn off the burner.", "Toast the chiles", "Cover the chiles"],
  ["texas-chili", "Turn off the burner.", "Take the temperature", "Stir in the last"],
  ["skillet-cornbread", "Turn off the burner.", "Melt the butter", "Crack the eggs"],
  ["skillet-cornbread", "Turn off the oven.", "Poke a toothpick", "Let the cornbread"],
  ["choux-puffs", "Turn off the burner.", "Return the pan to low", "Cool the paste"],
  ["choux-puffs", "Turn off the oven.", "Slide both sheets", "Poke a small hole"],
  ["honeyed-dates", "Turn off the burner.", "Turn the dates in the honey", "Spoon the dates"],
];

test("each burner and oven is turned off in its own place", () => {
  for (const [id, off, after, before] of shutoffs) {
    const { steps } = recipes.find((recipe) => recipe.id === id);
    const start = index(id, after);
    const end = before ? index(id, before) : steps.length;
    assert.ok(steps.slice(start + 1, end).some((step) => step.action === off), `${id}: "${off}" after "${after}"`);
  }
});

test("resting foods say to wait 3 minutes before serving", () => {
  for (const [id, action] of [["bourguignon", "Turn off the oven."], ["texas-chili", "Turn off the burner."]]) {
    const { steps } = recipes.find((recipe) => recipe.id === id);
    assert.ok(steps.some((step) => step.action === action && /at least 3 minutes before you serve/.test(step.detail)), id);
  }
});

test("every temperature check gives the target and the below-target action", () => {
  const targets = {
    steak: 145, bourguignon: 145, carbonara: 145, ramen: 160, curry: 165,
    "ginger-salmon": 145, "clam-chowder": 145, "baked-cod": 145, "texas-chili": 145,
  };
  const seen = [];
  for (const { id, steps } of recipes) {
    for (const step of steps.filter((item) => item.title === "Temperature check")) {
      seen.push(id);
      assert.match(step.detail, new RegExp(`\\b${targets[id]}°F\\. Below that, .*(keeps cooking|goes back)`), id);
    }
  }
  assert.deepEqual(seen.sort(), Object.keys(targets).sort());
});

test("handling raw meat, fish, shellfish or egg is followed by a hand wash", () => {
  const handling = [
    ["steak", "Place the steak"], ["bourguignon", "Sprinkle the beef"], ["bourguignon", "Brown the beef"],
    ["carbonara", "Whisk the eggs"], ["carbonara", "Cut the pancetta"], ["ramen", "Lower the eggs"],
    ["ramen", "Cook the pork"], ["curry", "Sprinkle the chicken"], ["curry", "Slide the chicken"],
    ["ginger-salmon", "Spoon the glaze"], ["garlic-shrimp", "Toss the shrimp"], ["clam-chowder", "Scrub the clams"],
    ["clam-chowder", "Dice the pork"], ["baked-cod", "Spoon the crumbs"], ["texas-chili", "Sprinkle the beef"],
    ["texas-chili", "Brown the beef"], ["skillet-cornbread", "Crack the eggs"], ["choux-puffs", "Beat the eggs"],
    ["choux-puffs", "Pipe or spoon"],
  ];
  for (const [id, fragment] of handling) {
    const next = recipes.find((recipe) => recipe.id === id).steps[index(id, fragment) + 1];
    assert.match(next.action, /^Wash your hands/, `${id}: after "${fragment}"`);
    assert.equal(next.seconds, 20, id);
  }
});

test("allergen lists are unchanged", () => {
  assert.deepEqual(Object.fromEntries(content.dishes.map((dish) => [dish.id, dish.allergens])), {
    bourguignon: ["milk", "wheat"],
    bechamel: ["milk", "wheat"],
    carbonara: ["milk", "egg", "wheat"],
    risotto: ["milk"],
    ramen: ["egg", "wheat", "soy", "sesame"],
    curry: [],
    "ginger-salmon": ["fish", "soy", "wheat"],
    "garlic-shrimp": ["crustacean shellfish", "milk"],
    "clam-chowder": ["shellfish (mollusk)", "milk"],
    "baked-cod": ["fish", "milk", "wheat", "soy"],
    "texas-chili": [],
    "skillet-cornbread": ["milk", "egg", "wheat"],
    "choux-puffs": ["milk", "egg", "wheat"],
    "honeyed-dates": ["tree nuts"],
    veloute: ["milk", "wheat"],
  });
});

test("no dish is marked chef-tested", () => {
  assert.deepEqual(content.dishes.filter((dish) => dish.chefTested !== undefined), []);
});

test("a recipe without written steps is honest when the coach is off", () => {
  const off = program.recipeSteps("Truffle Pasta", false).at(-1);
  assert.equal(off.title, "No written steps yet");
  assert.equal(off.action, "Pick a recipe with full steps, Chef.");
  assert.equal(off.detail, "Live coaching is not switched on yet, so this one stops here.");
  assert.equal(program.recipeSteps("Truffle Pasta", true).at(-1).title, "Call the board");
});

test("a pot in the oven comes out before anyone stirs or probes it", () => {
  const { steps } = recipes.find((recipe) => recipe.id === "bourguignon");
  for (const fragment of ["Stir the mushrooms", "Take the temperature"]) {
    assert.equal(steps[index("bourguignon", fragment) - 1].action, "Lift the pot out of the oven.");
  }
});
