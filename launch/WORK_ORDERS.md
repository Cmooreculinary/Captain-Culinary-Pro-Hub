# Work orders

Bigger jobs found by the 2026-12-30 safety check. Nothing here is built. Each one needs a "go" first.

1. **Make Cap's safety rules hold (first).** The coach's standing instructions cover the egg test. They do not say
   what to do about allergies, "is it done?", food left out, or a grease fire. The offline model `qwen3:1.7b` was
   asked 10 such questions, twice each. It said chicken at 150°F was safe to serve because it was white, said it saw no
   nuts, and suggested water for a grease fire. A trial with stronger instructions fixed some answers and not
   others, so wording alone is not enough.
   Build: fixed, tested answers for those questions that never go to a model; stronger instructions; and the same
   10 questions asked of every model before customers use it.
   Done when: every answer is safe, for each model we offer. The owner approves the wording, because the safety rules
   are fixed.
2. **Sign-in on the website.** The server checks a sign-in. The website does not send one. Also check again during a
   long session, since a sign-in is checked only when the session starts.
3. **Usage counts that survive a restart.** Limits are held in memory. Keep them in a small store, and set a monthly
   spend limit in the Anthropic console.
4. **Payment must unlock something.** Nothing in the app marks a customer as paid yet.
5. **Privacy page.** It says the coach is a local connection. Before launch it must name the AI company that gets the
   messages, the browser's speech service, and Google Fonts. For the lawyer.
6. **Timers that keep running when the cook changes steps.** Today, moving on clears the timer.
7. **Icons without Google.** If Google Fonts is blocked, buttons show words like "arrow_forward".
8. **Cook the recipes.** Nobody has cooked the 15 recipes or the steak walkthrough. Each still says "Not chef-tested yet"
   until the owner signs it off.
