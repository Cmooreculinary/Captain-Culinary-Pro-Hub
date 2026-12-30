import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");

test("preview pages distinguish examples and plans from active services", () => {
  const welcome = source("screens/WelcomeScreen.tsx");
  assert.match(welcome, /Sample conversation/);
  assert.doesNotMatch(welcome, /Live Feedback|Start Cooking Live/);
  assert.match(source("screens/ProgramScreen.tsx"), /Planned 16-week/);
  assert.match(source("screens/EnrollScreen.tsx"), /Checkout unavailable/);
  assert.doesNotMatch(source("screens/PaymentScreen.tsx"), /Apple Pay|Google Pay|Secure Checkout/);
});

// FDA, Serving Up Safe Buffets (home hot holding).
// https://www.fda.gov/food/buy-store-serve-safe-food/serving-safe-buffets
test("both rice sides use a thermometer for hot holding", () => {
  const dishes = source("content/dishes.ts");
  const holds = dishes.split("\n").filter(line => line.includes('s("Hold the rice"'));
  assert.equal(holds.length, 2);
  for (const line of holds) {
    assert.match(line, /140°F or hotter/);
    assert.match(line, /thermometer/);
  }
  assert.doesNotMatch(dishes, /stays hot under the lid/i);
});

test("recipe timers match explicit durations and fit the stated estimate", () => {
  const recipes = source("content/dishes.ts").split('    id: "').slice(1);
  assert.equal(recipes.length, 15);
  for (const recipe of recipes) {
    const name = recipe.split('"')[0];
    const estimate = Number(recipe.match(/minutes: (\d+)/)[1]);
    let total = 0;
    for (const line of recipe.split("\n")) {
      const timer = line.match(/, (\d+)\),$/);
      if (!timer) continue;
      const seconds = Number(timer[1]);
      total += seconds;
      const duration = line.match(/(?:for |runs |full |Cover for |sit for )(\d+) (minutes?|seconds?)\b/);
      if (duration) {
        assert.equal(seconds, Number(duration[1]) * (duration[2].startsWith("minute") ? 60 : 1), name);
      }
    }
    assert.ok(total <= estimate * 60, name);
  }
});
