// Source checks: each fails when a fix is unplugged from the screen that uses it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const cook = () => source("screens/CookScreen.tsx");

test("the cook screen only shows lines that belong to the step on screen", () => {
  assert.ok(cook().includes("liveLine(coach.entries, entriesAtStep, coach.streamingText)"));
  const showStep = cook().match(/const showStep = \(index: number\) => \{[\s\S]*?\n  \};/);
  assert.ok(showStep, "showStep not found");
  assert.ok(showStep[0].includes("setEntriesAtStep(coach.entries.length)"));
});

test("the Full steps list keys each step by its place, since two steps can share words", () => {
  assert.ok(cook().includes("key={`${index}-${item.action}`}"));
});

test("a recipe with no walkthrough says its ingredient list is not written", () => {
  assert.ok(cook().includes('recipe.level, "The ingredient list is not written yet."]'));
});

test("the cook screen's close button uses closeTo", () => {
  assert.ok(cook().includes("const location = useLocation();"));
  assert.ok(cook().includes('aria-label="Close session" onClick={() => { const to = closeTo(location.key); if (to === -1) navigate(-1); else navigate(to, { replace: true }); }}'));
});

test("an unknown address goes home", () => {
  assert.ok(source("App.tsx").includes('<Route path="*" element={<Navigate to="/" replace />} />'));
});

test("the home screen takes its words from the coach switch", () => {
  const welcome = source("screens/WelcomeScreen.tsx");
  assert.ok(welcome.includes("welcomeWords(coachSwitchedOn)"));
  for (const use of ["words.badge", "words.start", "words.menu", "words.headline[0]", "words.headline[1]", "words.blurb", "words.chip"]) {
    assert.ok(welcome.includes(use), use);
  }
});

test("the coach address comes from coachEndpoint", () => {
  assert.ok(source("coach.ts").includes("coachEndpoint(import.meta.env.VITE_COACH_WS_URL, import.meta.env.DEV)"));
});
