import { after, test } from "node:test";
import assert from "node:assert/strict";

import { close, load } from "./helpers/app.mjs";

after(close);

test("no master claims the oldest recipe collection from antiquity", async () => {
  const { masters } = await load("/src/content/masters.ts");
  assert.doesNotMatch(JSON.stringify(masters), /oldest recipe collection to survive from antiquity/);
});

test("basmati is from India and Pakistan", async () => {
  const { classes } = await load("/src/content/classes.ts");
  const bodies = classes.flatMap((item) => item.sections.map((section) => section.body));
  const rice = bodies.find((text) => text.startsWith("Basmati from"));
  assert.ok(rice);
  assert.match(rice, /^Basmati from India and Pakistan /);
});

test("the Apicius source is labeled by what it is and who hosts it", async () => {
  const { masters } = await load("/src/content/masters.ts");
  const labels = masters.find((master) => master.id === "apicius").sources.map((source) => source.label);
  assert.ok(labels.includes("Apicius, Encyclopaedia Romana (hosted by the University of Chicago)"), labels.join("; "));
});
