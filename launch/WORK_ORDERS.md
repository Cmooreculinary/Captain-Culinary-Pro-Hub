# Work orders

Bigger jobs found by the 2026-12-30 safety check. Except for item 1, nothing here is built. Each one needs a "go" first.

1. **Make Cap's safety rules hold. Built 2026-12-30; one thing left.** Dangerous questions about fires, allergic
   reactions, allergies, "is it done?", food left out and the camera now get fixed answers from
   `backend/app/safety.py`, without asking a model. Every model has stronger instructions, and its replies are checked
   a sentence at a time and cut off before an unsafe one.
   An emergency (fire, choking, reaction, burning clothes) holds until the cook says "everyone is safe" or "false
   alarm". Cap does not guess that it is over.
   It is not perfect. On the newest questions nobody had tuned it for, 129 of 137 got a fixed answer, and the reply
   check caught 35 of 50 unsafe sentences. Those misses were then fixed, but new wording will find new ones. It reads
   English only.
   The owner approved the fire, allergy, chicken and left-out wording on 2026-12-31. The newer emergency wording
   (choking, burning clothes, get out, lid on, repeats) still needs approval, and a certified first aid instructor
   should read it.
   Left: run `backend/scripts/ask_safety_questions.py` on every model before customers use it. A burn, a cut or a gas smell has no fixed answer yet.
   Done when: every answer is safe, for each model we offer.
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
9. **Reconnect the coach.** If the connection drops, the screen stays offline until the page is reloaded, and Cap
   forgets an emergency. Reconnect by itself and carry the emergency over. Do this before the coach goes live.
10. **Louder long timers.** The alarm is one short beep, and nothing keeps the screen awake.
11. **Payment and class wording.** `/pay` still opens by direct link and mentions Apple Pay, and some class text says
    "tell Cap". Unknown web addresses show a blank page.
