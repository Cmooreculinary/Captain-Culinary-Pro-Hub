import { after, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { parseSync } from "vite";

import { close, load } from "./helpers/app.mjs";

after(close);

test("a recipe with no written steps says so, in one step", async () => {
  const { recipeSteps } = await load("/src/program.ts");
  const steps = recipeSteps("Classic Burger");
  assert.equal(steps.length, 1);
  assert.equal(steps[0].title, "No written steps");
  assert.equal(steps[0].action, "The Classic Burger has no written steps, Chef.");
  // No promise of live help or of steps to come: not "live", not "real time", not Cap coaching the cook through it, not "yet" or "on the way".
  const promise = /\blive\b|real[\s-]?time|\bcap\b|coach|\bguide|(talk|walk|take)s? you through|\byet\b|on the way|coming|soon/i;
  for (const value of [steps[0].title, steps[0].action, steps[0].detail, steps[0].insight]) assert.doesNotMatch(value, promise);
});

test("only the four known recipe cards are unwritten", async () => {
  const { recipes } = await load("/src/program.ts");
  const { findDishes } = await load("/src/content/dishes.ts");
  const unwritten = recipes.map((recipe) => recipe.id).filter((id) => findDishes([id]).length === 0);
  const allowed = ["pasta", "toast", "burger", "salad"];
  assert.deepEqual(unwritten.filter((id) => !allowed.includes(id)), []);
});

test("the coach address is empty in production unless set", async () => {
  const { coachEndpoint } = await load("/src/coachEndpoint.ts");
  assert.equal(coachEndpoint(undefined, false), "");
  assert.equal(coachEndpoint("  ", false), "");
  assert.equal(coachEndpoint(undefined, true), "ws://localhost:8000/ws/coach");
  assert.equal(coachEndpoint(" wss://x.example/ws/coach ", false), "wss://x.example/ws/coach");
});

const words = () => load("/src/welcomeWords.ts");
const flat = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(flat));
const allWords = ({ welcomeWords, enrollPerk, lessonTalk }, on) => flat([welcomeWords(on), enrollPerk(on), lessonTalk(on)]);

test("with a coach address set, the screens use the live wording", async () => {
  const { welcomeWords, enrollPerk, lessonTalk } = await words();
  assert.deepEqual(welcomeWords(true), {
    badge: "Live Feedback",
    start: "Start Cooking Live",
    menu: "Live cooking",
    headline: ["Live Chef in", "Your Kitchen."],
    blurb: "Cap is your AI kitchen coach. He coaches one action at a time, from what you tell him.",
    chip: "Conversational",
  });
  assert.equal(enrollPerk(true), "Live coaching, one action at a time");
  assert.deepEqual(lessonTalk(true), {
    text: "Ask Cap on the live session. He answers from what you report, one action at a time.",
    link: "Open live cooking",
  });
});

test("with no coach address, the only mentions of live say it is not switched on", async () => {
  const notOn = ["Live coaching is not switched on for this site yet.", "Live coaching, one action at a time (not switched on yet)"];
  for (const value of allWords(await words(), false)) {
    const rest = notOn.reduce((left, phrase) => left.replaceAll(phrase, ""), value);
    assert.doesNotMatch(rest, /live/i, value);
  }
});

/** Every quoted string, template text and JSX text in a source file. Comments and names in the code are left out. */
function shownText(file, source) {
  const { program, errors } = parseSync(file, source);
  assert.deepEqual(errors, [], file);
  const found = [];
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    if ((node.type === "Literal" || node.type === "JSXText") && typeof node.value === "string") found.push(node.value);
    if (node.type === "TemplateElement") found.push(node.value.raw);
    Object.values(node).forEach(visit);
  };
  visit(program);
  return found;
}

test("the text scan sees quoted, template and JSX text", () => {
  const found = shownText("sample.tsx", 'const a = "Go live"; const b = `live ${a}`; export const c = <p title="Live now">We are live</p>;');
  assert.equal(found.filter((text) => /\blive\b/i.test(text)).length, 4);
});

// Text with the word "live" that may stay, as "file: text", each with its reason beside it. None today.
const allowedLive = [];

test("no screen or component writes the word live by hand", () => {
  const src = new URL("../src/", import.meta.url);
  const files = ["screens", "components"].flatMap((folder) => readdirSync(new URL(`${folder}/`, src), { recursive: true }).filter((name) => /\.tsx?$/.test(name)).map((name) => `${folder}/${name}`));
  files.push("program.ts");
  assert.ok(files.length > 20, `only ${files.length} files found`);
  const found = files.flatMap((file) => shownText(file, readFileSync(new URL(file, src), "utf8")).filter((text) => /\blive\b/i.test(text)).map((text) => `${file}: ${text.trim()}`));
  assert.deepEqual(found, allowedLive);
});

test("the close button stays on the site when the page was opened directly", async () => {
  const { closeTo } = await load("/src/closeTo.ts");
  assert.equal(closeTo("default"), "/discover");
  assert.equal(closeTo("k3j9x2"), -1);
});
