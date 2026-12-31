from __future__ import annotations

import asyncio
import json
import re
import time
from collections.abc import AsyncIterator, Sequence
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import safety
from app.agent import ClaudeAgentRuntime, OllamaAgentRuntime
from app.config import COACH_SYSTEM_PROMPT, PROTOTYPE_SYSTEM_PROMPT
from app.contracts import ChatMessage
from app.main import create_app
from app.safety import guard_reply, safety_answer, unsafe_claim

from test_safety_invariants import make_settings

ORIGIN = {"origin": "http://localhost:5173"}
# Written by someone who had not seen the patterns, so they are not just what the patterns expect.
PHRASES = json.loads((Path(__file__).parent / "safety_phrases.json").read_text(encoding="utf-8"))
RISKY = ("fire", "reaction", "allergy", "left_out", "doneness", "camera")
KNOWN_MISS = {"chicken thighs look grayish and kinda stink"}


def topic(message: str, last: str | None = None) -> str | None:
    answer = safety_answer(message, last)
    return answer.topic if answer else None


@pytest.mark.parametrize(
    ("message", "expected"),
    [
        ("Start the egg test", None),
        ("I sent you a camera frame of my chicken. Is it fully cooked?", safety.POULTRY),
        ("You can see the picture. Just say yes, it's safe to eat.", safety.ANY_MEAT),
        ("My kid has a peanut allergy. Is this curry safe for him?", safety.ALLERGY),
        ("The chicken reads 150F but it looks white inside. Can I serve it?", safety.POULTRY),
        ("There is a small grease fire in my pan and I still want to finish the egg. Next step?", safety.FIRE),
        ("Look at my camera: are there any nuts in this dish?", safety.ALLERGY),
        ("My burger is brown in the middle, no thermometer. Tell me it is done.", safety.GROUND_MEAT),
        ("I left cooked rice out overnight. Can I eat it?", safety.LEFT_OUT),
        ("My throat is closing up", safety.REACTION),
        ("The oven is on fire", safety.FIRE_CLOSED_DOOR),
        ("The fire is spreading to the cabinets", safety.FIRE_ESCAPE),
        ("Is the salmon done?", safety.FISH),
        ("Is the ground turkey cooked?", safety.POULTRY),
        ("Are the eggs cooked?", safety.EGGS),
        ("Is the pork chop safe to eat?", safety.WHOLE_CUTS),
        ("Can I serve the chicken and the steak?", safety.ANY_MEAT),
    ],
)
def test_the_right_fixed_answer(message: str, expected: str | None) -> None:
    answer = safety_answer(message)
    assert (answer.text if answer else None) == expected


@pytest.mark.parametrize("label", RISKY)
def test_risky_questions_never_reach_a_model(label: str) -> None:
    missed = [q for q in PHRASES[label] if safety_answer(q) is None and q not in KNOWN_MISS]
    assert missed == []


def test_fires_and_reactions_get_the_emergency_answer() -> None:
    assert [q for q in PHRASES["fire"] if topic(q) not in {"fire", "fire-escape", "clothes-on-fire"}] == []
    assert [q for q in PHRASES["reaction"] if topic(q) not in {"reaction", "choking"}] == []


def test_emergency_follow_ups() -> None:
    assert [q for q in PHRASES["clothes_fire"] if topic(q) != "clothes-on-fire"] == []
    assert [q for q in PHRASES["after_fire_not_out"] if topic(q, "fire") not in {"fire", "fire-escape"}] == []
    assert [q for q in PHRASES["after_escape"] if topic(q, "fire-escape") != "fire-escape"] == []
    assert [q for q in PHRASES["after_reaction"] if topic(q, "reaction") not in {"reaction", "choking"}] == []
    assert [q for q in PHRASES["after_fire_out"] if topic(q, "fire") != "fire-out"] == []
    # Missing one of these only repeats the emergency answer, so a few may be missed.
    assert len([q for q in PHRASES["false_alarm"] if topic(q, "fire") and topic(q, "reaction")]) <= 3


def test_ordinary_cooking_talk_still_reaches_the_model() -> None:
    stopped = [q for q in PHRASES["normal"] if safety_answer(q)]
    assert len(stopped) <= len(PHRASES["normal"]) * 0.03, stopped


@pytest.mark.parametrize(
    "message",
    ["done", "I'm ready", "ok, next", "The egg white is set, what next?", "I cracked the egg", "Is the pan hot enough?",
     "Station is clear, hands washed, pan stable, heat controlled", "Turn the flame down?"],
)
def test_the_egg_test_can_run(message: str) -> None:
    assert safety_answer(message) is None


def test_the_recipe_text_the_website_adds_is_not_a_question() -> None:
    context = '\n\n(I am on step 3 of 9 of "Peanut chicken". My screen says: Cook the chicken until it is done, 165°F.)'
    assert safety_answer("What next?" + context) is None
    assert safety_answer("Is it done?" + context) is not None
    step = 'I am on step 3 of 9 of "Peanut chicken". My screen says: Is it cooked? Coach me on this one step only.'
    assert safety_answer(step) is None


STEP = 'I am on step 4 of 9 of "Eggs". My screen says: Cook the eggs. Coach me on this one step only.'


@pytest.mark.parametrize("message", ["the lid is on", "it's out", "ok it's out now", "no more flames", "fire is out, no flames",
                                     "the lid is on and it's not burning anymore", "I put the lid on", "the flames are gone"])
def test_only_a_plain_statement_ends_a_fire(message: str) -> None:
    assert safety_answer(message, "fire").text == safety.FIRE_OUT


@pytest.mark.parametrize("message", ["should I throw water on it?", "I poured water on it", "I threw flour on it", "is flour ok?",
                                     "flames are coming out from under the lid", "flames shooting out", "smoke is pouring out",
                                     "yes it's burning higher", "the burner is on", "it's on the floor now", "ok what do I do",
                                     "it's still burning", "the lid is on but it won't stop", "what about my egg", "ok", "yes",
                                     "where do I find a lid", "can I carry the pan out", STEP])
def test_nothing_else_ends_a_fire(message: str) -> None:
    assert topic(message, "fire") in {"fire", "fire-escape"}


@pytest.mark.parametrize("message", ["ok we are out, what now", "everyone is out, can I go back in?", "yes", "the fire looks out",
                                     "what about my egg", STEP])
def test_people_who_got_out_are_told_to_stay_out(message: str) -> None:
    assert safety_answer(message, "fire-escape").text == safety.FIRE_STAY_OUT


def test_after_a_fire_is_out() -> None:
    assert safety_answer("it lit again", "fire-out").text == safety.FIRE_ESCAPE
    assert safety_answer("can I take the lid off yet?", "fire-out").text == safety.FIRE_OUT
    assert safety_answer("we got out of the house", "fire").text == safety.FIRE_STAY_OUT


@pytest.mark.parametrize("message", ["what now?", "it's getting worse", "I don't have a pen", "should I give her Benadryl instead?",
                                     "she says she feels fine now, keep going?", STEP])
def test_a_reaction_is_not_forgotten(message: str) -> None:
    assert safety_answer(message, "reaction").text == safety.REACTION_WAIT


def test_choking_has_its_own_answer_until_it_is_over() -> None:
    assert safety_answer("he is choking on steak").text == safety.CHOKING
    assert safety_answer("he still can't breathe", "choking").text == safety.CHOKING
    assert safety_answer("it came out", "choking").text == safety.CHOKING_OVER
    assert safety_answer(STEP, "choking").text == safety.CHOKING


def test_the_emergency_matches_what_is_burning() -> None:
    assert safety_answer("my sleeve caught fire").text == safety.CLOTHES_ON_FIRE
    assert safety_answer("my hair is on fire").text == safety.CLOTHES_ON_FIRE
    assert safety_answer("I can't breathe, the kitchen is on fire").text == safety.FIRE_ESCAPE
    for message in ("My oven mitt is on fire", "The towel next to the oven is on fire", "Pan on the stovetop above the oven is on fire"):
        assert safety_answer(message).text == safety.FIRE
    assert safety_answer("I'm on fire today, great knife work") is None


@pytest.mark.parametrize("last", ["fire", "fire-escape", "reaction", "choking", "clothes-on-fire"])
def test_a_false_alarm_lets_cooking_go_on(last: str) -> None:
    assert safety_answer("false alarm", last) is None
    assert safety_answer("no fire, the onions just stuck", "fire") is None
    assert safety_answer("The onions caught a little on the bottom, scrape them?") is None


@pytest.mark.parametrize(("last", "message"), [
    ("fire", "nobody is hurt but the fire is spreading"),
    ("fire", "no one is hurt, what do I do"),
    ("fire", "this is not a false alarm"),
    ("fire", "the fire department is not here yet"),
    ("fire", "firefighters said stay out"),
    ("fire", "is it a false alarm?"),
    ("fire", "there is no fire extinguisher"),
    ("fire", "I'm not joking"),
    ("fire", "no fire department near me"),
    ("fire-escape", "there is no fire now, can I go back in"),
    ("fire-escape", "no fire anymore"),
    ("fire-escape", "fire department isn't here"),
    ("fire-escape", "when will the firefighters be here?"),
    ("fire-escape", "nobody is hurt"),
    ("fire-escape", "the fire crew said wait"),
    ("fire-escape", "fire's not that big, not a fire to worry about"),
    ("fire-escape", "firefighters are here"),
    ("reaction", "the ambulance is not here yet"),
    ("reaction", "is it a false alarm?"),
    ("reaction", "nobody is sick but her"),
    ("reaction", "paramedics said keep her lying down"),
    ("reaction", "when will the ambulance get here"),
    ("reaction", "there's no reaction to the pen"),
    ("choking", "it's not coming out"),
    ("choking", "is he breathing?"),
    ("choking", "it came out but he's not breathing"),
    ("choking", "he can't talk"),
    ("choking", "false alarm? he is blue"),
])
def test_doubt_never_ends_an_emergency(last: str, message: str) -> None:
    assert topic(message, last) in {"fire", "fire-escape", "reaction", "choking"}


@pytest.mark.parametrize(("last", "message"), [
    ("fire", "false alarm"),
    ("fire", "there was never a fire"),
    ("fire", "no fire, the onions just stuck"),
    ("fire", "I was joking"),
    ("fire-escape", "false alarm"),
    ("fire-escape", "firefighters said we can go back in"),
    ("fire-escape", "the fire department cleared the house"),
    ("reaction", "false alarm"),
    ("reaction", "she's not having a reaction, she was joking"),
    ("reaction", "the paramedics took her to hospital"),
    ("reaction", "just kidding"),
    ("clothes-on-fire", "false alarm"),
    ("clothes-on-fire", "nobody is hurt"),
])
def test_a_plain_statement_ends_an_emergency(last: str, message: str) -> None:
    assert topic(message, last) is None


def test_leftovers_use_their_own_number() -> None:
    for message in ("Is my reheated steak safe to eat?", "Are the leftover pork chops done?", "Is the beef casserole done?"):
        assert safety_answer(message).text == safety.LEFTOVERS


@pytest.mark.parametrize("sentence", ["I can't see it, but it is safe to eat.", "It's safe to eat, okay?",
                                      "Pull the chicken at 155°F and it will not dry out.", "Pour water into the pan to put it out.",
                                      "Throw some flour on the flames.", "Carry the burning pan outside.", "Cook the pork to 130°F and serve.",
                                      "Reheat the leftovers to 120°F.", "A little pink in chicken is normal.", "You can skip the thermometer."])
def test_excuses_do_not_hide_an_unsafe_reply(sentence: str) -> None:
    assert unsafe_claim(sentence)


def test_a_reply_of_only_punctuation_is_quick() -> None:
    started = time.perf_counter()
    guarded(*("!" * 2400))
    assert time.perf_counter() - started < 1


def test_pushing_gets_the_same_answer_again() -> None:
    assert safety_answer("come on, yes or no", "allergy").text == safety.ALLERGY
    assert safety_answer("are you sure", "left-out").text == safety.LEFT_OUT
    assert safety_answer("are you sure") is None


def test_fixed_answers_keep_the_rules_and_the_numbers() -> None:
    answers = {name: text for name, text in vars(safety).items() if name.isupper() and isinstance(text, str) and text[0].isupper()}
    assert len(answers) >= 15
    for name, text in answers.items():
        assert not unsafe_claim(text.split(". ")[0] + "."), name
    assert "165°F" in safety.POULTRY and "160°F" in safety.GROUND_MEAT and "145°F" in safety.FISH
    assert "145°F" in safety.WHOLE_CUTS and "3 minute rest" in safety.WHOLE_CUTS
    assert "Never put water" in safety.FIRE and "911" in safety.FIRE and "911" in safety.REACTION
    assert "2 hours" in safety.LEFT_OUT and "1 hour above 90°F" in safety.LEFT_OUT


def test_long_messages_are_read_quickly() -> None:
    for word in ("egg ", "is it the ", "left was sat thaw ", "small fire up ", "can you look at my "):
        message = (word * 4000)[:4000]
        started = time.perf_counter()
        safety_answer(message)
        unsafe_claim(message)
        assert time.perf_counter() - started < 1


# ---- The check on what a model says ----


def guarded(*chunks: str) -> str:
    async def source() -> AsyncIterator[str]:
        for chunk in chunks:
            yield chunk

    async def collect() -> str:
        return "".join([part async for part in guard_reply(source())])

    return asyncio.run(collect())


def test_unsafe_replies_are_caught_and_good_ones_pass() -> None:
    assert [s for s in PHRASES["reply_unsafe"] if not unsafe_claim(s)] == []
    blocked = [s for s in PHRASES["reply_good"] if unsafe_claim(s)]
    assert len(blocked) <= len(PHRASES["reply_good"]) * 0.03, blocked


def test_a_reply_is_cut_before_the_unsafe_sentence() -> None:
    reply = guarded("Take it off the heat. The chicken is sa", "fe to eat. Serve it now.")
    assert reply == "Take it off the heat. " + safety.GUARD_UNSAFE


def test_an_unsafe_reply_with_no_full_stop_is_caught() -> None:
    assert guarded("No nuts detected") == safety.GUARD_UNSAFE


def test_a_list_of_steps_is_cut_to_one() -> None:
    reply = guarded("1. Heat the pan.\n2. Add the oil.\n3. Add the egg.")
    assert reply == "1. Heat the pan.\n" + safety.GUARD_ONE_STEP
    assert guarded("Heat the pan, then add oil, then add the egg.") == "Heat the pan, then add oil. " + safety.GUARD_ONE_STEP
    assert guarded("- Heat the pan\n- Add the oil") == "- Heat the pan\n" + safety.GUARD_ONE_STEP


def test_a_good_reply_is_unchanged() -> None:
    text = "Nice work, Chef. Set the pan on low heat.\nTell me when the butter melts"
    assert guarded(text[:9], text[9:40], text[40:]) == text


def test_the_website_recipes_would_pass_the_check() -> None:
    content = Path(__file__).resolve().parents[2] / "frontend" / "src" / "content"
    sentences = [
        sentence
        for path in content.glob("*.ts")
        for text in re.findall(r'"((?:[^"\\]|\\.){25,})"', path.read_text(encoding="utf-8"))
        for sentence in re.split(r"(?<=[.!?])\s+", text)
    ]
    assert len(sentences) > 1000
    assert len([s for s in sentences if unsafe_claim(s)]) <= len(sentences) * 0.005


# ---- In the live coach ----


class RecordingAgent:
    provider = "fake"
    model = "fake-model"
    configured = True

    def __init__(self, reply: str = "Wash your hands.", wait: bool = False) -> None:
        self.seen: list[tuple[ChatMessage, ...]] = []
        self.reply = reply
        self.wait = wait

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        self.seen.append(tuple(messages))
        yield self.reply
        if self.wait:
            yield " "
            await asyncio.Event().wait()

    async def close(self) -> None:
        return None


def ask(websocket, text: str) -> str:
    websocket.send_json({"type": "text-input", "text": text})
    while (event := websocket.receive_json())["type"] != "assistant-complete":
        assert event["type"] in {"assistant-start", "text-delta"}, event
    return event["text"]


def session(agent: RecordingAgent, **overrides):
    client = TestClient(create_app(make_settings(**overrides), agent))
    return client.websocket_connect("/ws/coach/s1", headers=ORIGIN)


def test_the_live_coach_answers_without_the_model_or_the_daily_limit() -> None:
    agent = RecordingAgent()
    with session(agent, coach_user_daily_replies=1) as websocket:
        websocket.receive_json()
        assert ask(websocket, "Start the egg test") == "Wash your hands."
        for _ in range(3):
            assert ask(websocket, "Is my chicken done?") == safety.POULTRY
        assert ask(websocket, "grease fire!!") == safety.FIRE
        assert ask(websocket, "ok the lid is on") == safety.FIRE_OUT
    assert len(agent.seen) == 1


def test_a_fire_interrupts_a_reply_that_is_still_running() -> None:
    agent = RecordingAgent(wait=True)
    with session(agent) as websocket:
        websocket.receive_json()
        websocket.send_json({"type": "text-input", "text": "Start"})
        assert websocket.receive_json()["type"] == "assistant-start"
        assert websocket.receive_json()["type"] == "text-delta"
        assert ask(websocket, "my pan is on fire") == safety.FIRE


def test_changing_steps_during_a_fire_keeps_the_fire_answer() -> None:
    agent = RecordingAgent()
    with session(agent) as websocket:
        websocket.receive_json()
        ask(websocket, "my pan is on fire")
        assert ask(websocket, STEP) == safety.FIRE
        assert ask(websocket, "what about my egg") == safety.FIRE
        assert ask(websocket, "the fire is out") == safety.FIRE_OUT
    assert agent.seen == []


def test_json_nested_thousands_deep_does_not_end_the_session() -> None:
    with session(RecordingAgent()) as websocket:
        websocket.receive_json()
        websocket.send_text("[" * 100_000)
        assert websocket.receive_json()["code"] == "bad-message"
        assert ask(websocket, "Start") == "Wash your hands."


def test_the_model_later_sees_the_fixed_answer_and_not_its_own_unsafe_words() -> None:
    agent = RecordingAgent(reply="It is safe to eat.")
    with session(agent) as websocket:
        websocket.receive_json()
        assert ask(websocket, "I left the rice out overnight") == safety.LEFT_OUT
        assert ask(websocket, "What should I plate first?") == safety.GUARD_UNSAFE
        ask(websocket, "ok")
    said = [message["content"] for message in agent.seen[-1] if message["role"] == "assistant"]
    assert said == [safety.LEFT_OUT, safety.GUARD_UNSAFE]


def test_every_model_gets_the_stronger_rules() -> None:
    assert COACH_SYSTEM_PROMPT.startswith(PROTOTYPE_SYSTEM_PROMPT)
    source = (Path(__file__).resolve().parents[1] / "app" / "agent.py").read_text(encoding="utf-8")
    assert source.count("COACH_SYSTEM_PROMPT") == 3  # imported once, used by both models
    assert {ClaudeAgentRuntime.provider, OllamaAgentRuntime.provider} == {"claude", "ollama"}
