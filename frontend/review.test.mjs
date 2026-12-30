// Run with node --test review.test.mjs from frontend/.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("walkthroughs match temperature guidance and timers", async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  try {
    const { dishes } = await vite.ssrLoadModule("/src/content/dishes.ts");
    const { steakSteps } = await vite.ssrLoadModule("/src/program.ts");
    const { classes } = await vite.ssrLoadModule("/src/content/classes.ts");
    assert.equal(classes.length, 20);
    assert.equal(dishes.length, 15);
    const expected = { curry: 165, ramen: 160, bourguignon: 145, "texas-chili": 145, "baked-cod": 145, "ginger-salmon": 145 };
    for (const dish of dishes) {
      assert.equal(dish.steps[1].seconds, 20);
      assert.equal(dish.steps[2].title, "Check the setup");
      const steps = JSON.stringify(dish.steps);
      if (expected[dish.id]) assert.ok(steps.includes(expected[dish.id] + "°F"), dish.id);
      if (dish.id === "curry") assert.doesNotMatch(steps, /145°F|beef/);
      if (["bourguignon", "texas-chili"].includes(dish.id)) {
        const check = dish.steps.findIndex(step => step.title === "Temperature check");
        assert.equal(dish.steps[check+1].seconds, 3 * 60);
      }
      for (const step of dish.steps) {
        if (!step.seconds) continue;
        const time = (step.action + " " + step.detail).match(/\b(\d+)(?: to (\d+))? (minutes?|seconds?)\b/);
        if (time) {
          const scale = time[3].startsWith("min") ? 60 : 1;
          assert.ok(step.seconds >= Number(time[1]) * scale && step.seconds <= Number(time[2] ?? time[1]) * scale, dish.id + " " + step.title);
        }
      }
    }
    assert.match(steakSteps.find(step => step.title === "Temperature check").detail, /145°F/);
    assert.ok(steakSteps.find(step => step.title === "Rest timer").seconds >= 3 * 60);
    assert.deepEqual(dishes.find(d => d.id === "honeyed-dates").allergens, ["tree nuts (walnuts)"]);
  } finally {
    await vite.close();
  }
});
