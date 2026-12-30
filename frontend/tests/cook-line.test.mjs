import { after, test } from "node:test";
import assert from "node:assert/strict";

import { close, load } from "./helpers/app.mjs";

after(close);

const entry = (role, text) => ({ id: text, role, text });
const line = async (...args) => (await load("/src/cookLine.ts")).liveLine(...args);

test("no entries gives no line", async () => {
  assert.equal(await line([], 0, ""), "");
});

test("a notice from an earlier step is not shown again", async () => {
  assert.equal(await line([entry("system", "Camera permission was not granted.")], 1, ""), "");
});

test("a reply that arrived on this step is shown", async () => {
  const entries = [entry("system", "Old notice."), entry("captain", "Nice work, Chef.")];
  assert.equal(await line(entries, 1, ""), "Nice work, Chef.");
});

test("the cook's own entries are never shown", async () => {
  assert.equal(await line([entry("chef", "Next step")], 0, ""), "");
  assert.equal(await line([entry("captain", "Heard."), entry("chef", "Next step")], 0, ""), "Heard.");
});

test("streaming text wins over everything", async () => {
  assert.equal(await line([entry("captain", "Older.")], 0, "Streaming"), "Streaming");
});

test("the newest matching entry wins", async () => {
  assert.equal(await line([entry("captain", "First."), entry("system", "Second.")], 0, ""), "Second.");
});
