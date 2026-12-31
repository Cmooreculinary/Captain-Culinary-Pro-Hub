import assert from "node:assert/strict";
import { test } from "node:test";

import { load } from "./load.mjs";

const [cook, content, program] = await load("/src/cook.ts", "/src/content/dishes.ts", "/src/program.ts");

test("the timer counts down to a deadline", () => {
  const endsAt = 1_000_000 + 180_000;
  assert.equal(cook.remainingSeconds(endsAt, 1_000_000), 180);
  assert.equal(cook.remainingSeconds(endsAt, 1_000_000 + 999), 180);
  assert.equal(cook.remainingSeconds(endsAt, 1_000_000 + 1_000), 179);
});

test("a long sleep lands on the right time and never below zero", () => {
  const endsAt = 9_000_000;
  assert.equal(cook.remainingSeconds(endsAt, 600_000), 8_400);
  assert.equal(cook.remainingSeconds(endsAt, endsAt), 0);
  assert.equal(cook.remainingSeconds(endsAt, endsAt + 3_600_000), 0);
});

test("whole-phrase voice commands move the screen", () => {
  for (const phrase of ["next", "Next step.", "NEXT STEP PLEASE!", "  next,  step "]) {
    assert.equal(cook.parseVoiceCommand(phrase), "next", phrase);
  }
  for (const phrase of ["Go back.", "last step", "Rewind!"]) {
    assert.equal(cook.parseVoiceCommand(phrase), "back", phrase);
  }
});

test("asking to repeat does not move the screen, so Cap answers it", () => {
  for (const phrase of ["repeat", "Repeat.", "repeat please"]) {
    assert.equal(cook.parseVoiceCommand(phrase), null, phrase);
  }
});

test("questions still go to the coach", () => {
  for (const phrase of ["what is the next step for the sauce", "do I go back to the pan", "next to the burner", "", "constructor"]) {
    assert.equal(cook.parseVoiceCommand(phrase), null, phrase);
  }
});

test("the step message names the recipe and step, and fits the server limit", () => {
  assert.equal(
    cook.stepMessage(2, 5, "the steak", { action: "Turn once.", detail: "Then leave it." }),
    'I am on step 2 of 5 of "the steak". My screen says: Turn once. Then leave it. Coach me on this one step only.',
  );
  const all = [...content.dishes.map((dish) => [dish.title, dish.steps]), ["the steak", program.steakSteps]];
  for (const [title, steps] of all) {
    steps.forEach((step, index) => {
      assert.ok(cook.stepMessage(index + 1, steps.length, title, step).length < 4000, `${title} step ${index + 1}`);
    });
  }
});

test("a question carries the chef's place in the recipe, unless it would not fit", () => {
  const context = cook.stepContext(1, 5, "Baked Cod", { action: "Set the oven to 400°F." });
  assert.equal(cook.withContext("Is it ready?", context), 'Is it ready?\n\n(I am on step 1 of 5 of "Baked Cod". My screen says: Set the oven to 400°F.)');
  const long = "a".repeat(3990);
  assert.equal(cook.withContext(long, context), long);
  assert.equal(cook.withContext("Hi", ""), "Hi");
});
