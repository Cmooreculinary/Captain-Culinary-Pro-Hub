import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// A second server that nobody closes keeps the process alive, so this runs in its own process with a time limit.
test("two loads at once share one server, and the run can exit", () => {
  const helper = new URL("./helpers/app.mjs", import.meta.url).href;
  const script = `
    const { close, load } = await import(${JSON.stringify(helper)});
    await Promise.all([load("/src/cookLine.ts"), load("/src/coachEndpoint.ts")]);
    await close();
  `;
  const run = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { encoding: "utf8", timeout: 60_000 });
  assert.equal(run.signal, null, "the process did not exit on its own");
  assert.equal(run.status, 0, run.stderr);
});
