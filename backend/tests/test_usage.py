"""Socket crash handling, usage limits and the history bound."""

from __future__ import annotations

import asyncio
import threading
from collections.abc import AsyncIterator, Sequence
from datetime import UTC, datetime, timedelta

import pytest
from fastapi import WebSocket
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import main
from app.config import Settings
from app.contracts import ChatMessage
from app.main import create_app
from app.session import MAX_HISTORY_BYTES, trim_history
from app.usage import UsageGuard
from tests.test_safety_invariants import make_settings


ORIGIN = {"origin": "http://localhost:5173"}
LIMIT_MESSAGE = "That is all the live coaching for today, Chef. The written steps still work."


class SlowAgent:
    """Starts a reply and never finishes it, so tests can see whether it was cancelled."""

    provider = "fake"
    model = "fake-model"
    configured = True

    def __init__(self) -> None:
        self.calls = 0
        self.cancelled = threading.Event()

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        self.calls += 1
        try:
            yield "Confirm your station. "
            await asyncio.Event().wait()
        finally:
            self.cancelled.set()

    async def close(self) -> None:
        return None


class QuickAgent(SlowAgent):
    def __init__(self) -> None:
        super().__init__()
        self.seen: list[tuple[ChatMessage, ...]] = []

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        self.calls += 1
        self.seen.append(tuple(messages))
        yield "Wash your hands."


def connect(client: TestClient, name: str = "s1"):
    return client.websocket_connect(f"/ws/coach/{name}", headers=ORIGIN)


def start_slow_reply(websocket) -> None:
    assert websocket.receive_json()["type"] == "ready"
    websocket.send_json({"type": "text-input", "text": "Start"})
    assert websocket.receive_json()["type"] == "assistant-start"
    assert websocket.receive_json()["type"] == "text-delta"


def full_reply(websocket, text: str = "Start") -> None:
    websocket.send_json({"type": "text-input", "text": text})
    assert websocket.receive_json()["type"] == "assistant-start"
    assert websocket.receive_json()["type"] == "text-delta"
    assert websocket.receive_json()["type"] == "assistant-complete"


def send_bad(websocket, kind: str) -> None:
    if kind == "junk":
        websocket.send_text("not json")
    elif kind == "array":
        websocket.send_text("[]")
    else:
        websocket.send_bytes(b"\x00\x01")


BAD_KINDS = ["junk", "array", "binary"]


@pytest.mark.parametrize("kind", BAD_KINDS)
def test_bad_message_is_answered_and_the_reply_still_cancels_on_hang_up(kind: str) -> None:
    agent = SlowAgent()
    with TestClient(create_app(make_settings(), agent)) as client, connect(client) as websocket:
        start_slow_reply(websocket)
        send_bad(websocket, kind)
        assert websocket.receive_json() == {
            "type": "error",
            "code": "bad-message",
            "message": "That message could not be read",
        }
        assert not agent.cancelled.is_set()
        websocket.close()
        assert agent.cancelled.wait(2)


@pytest.mark.parametrize("kind", BAD_KINDS)
def test_coaching_carries_on_after_a_bad_message(kind: str) -> None:
    with TestClient(create_app(make_settings(), QuickAgent())) as client, connect(client) as websocket:
        websocket.receive_json()
        send_bad(websocket, kind)
        assert websocket.receive_json()["code"] == "bad-message"
        full_reply(websocket)


def test_unexpected_failure_still_cancels_the_reply(monkeypatch: pytest.MonkeyPatch) -> None:
    def explode(*_args) -> None:
        raise RuntimeError("boom")

    monkeypatch.setattr(main, "_decode_camera_frame", explode)
    agent = SlowAgent()
    cancelled_in_time: list[bool] = []
    with pytest.raises(RuntimeError, match="boom"):
        with TestClient(create_app(make_settings(), agent)) as client, connect(client) as websocket:
            start_slow_reply(websocket)
            websocket.send_json({"type": "camera-frame"})
            # Recorded, not asserted: leaving the block re-raises over a failed assert.
            cancelled_in_time.append(agent.cancelled.wait(2))
    assert cancelled_in_time == [True]


def test_reply_to_a_vanished_socket_raises_nothing(monkeypatch: pytest.MonkeyPatch) -> None:
    original = WebSocket.send_json
    loop_errors: list[dict] = []
    finished = threading.Event()

    async def flaky(self, data, mode="text"):
        if data["type"] != "ready":
            task = asyncio.current_task()
            task.get_loop().set_exception_handler(lambda _loop, context: loop_errors.append(context))
            task.add_done_callback(
                lambda done: (loop_errors.append({"error": done.exception()}) if done.exception() else None,
                              finished.set())
            )
            raise RuntimeError("socket is gone")
        await original(self, data, mode)

    monkeypatch.setattr(WebSocket, "send_json", flaky)
    with TestClient(create_app(make_settings(), QuickAgent())) as client, connect(client) as websocket:
        websocket.receive_json()
        websocket.send_json({"type": "text-input", "text": "Start"})
        assert finished.wait(2)
    assert loop_errors == []


def limited_app(agent, **limits):
    return create_app(make_settings(**limits), agent)


def test_user_daily_limit_stops_the_model_being_called() -> None:
    agent = QuickAgent()
    with TestClient(limited_app(agent, coach_user_daily_replies=1)) as client, connect(client) as websocket:
        websocket.receive_json()
        full_reply(websocket)
        websocket.send_json({"type": "text-input", "text": "Again"})
        assert websocket.receive_json() == {"type": "error", "code": "daily-limit", "message": LIMIT_MESSAGE}
        websocket.send_json({"type": "heartbeat"})
        assert websocket.receive_json()["type"] == "heartbeat-ack"
    assert agent.calls == 1


def test_interrupted_replies_count() -> None:
    agent = SlowAgent()
    with TestClient(limited_app(agent, coach_user_daily_replies=1)) as client, connect(client) as websocket:
        start_slow_reply(websocket)
        websocket.send_json({"type": "interrupt-signal"})
        assert websocket.receive_json()["interrupted"] is True
        websocket.send_json({"type": "text-input", "text": "Again"})
        assert websocket.receive_json()["code"] == "daily-limit"
    assert agent.calls == 1


class NamedVerifier:
    async def verify(self, token: str) -> str:
        return token


def sign_in(websocket, user: str) -> None:
    websocket.send_json({"type": "auth", "token": user})
    assert websocket.receive_json()["type"] == "ready"


def test_total_daily_limit_covers_all_users() -> None:
    agent = QuickAgent()
    app = create_app(make_settings(coach_total_daily_replies=1), agent, NamedVerifier())
    with TestClient(app) as client:
        with connect(client) as websocket:
            sign_in(websocket, "ann")
            full_reply(websocket)
        with connect(client) as websocket:
            sign_in(websocket, "bob")
            websocket.send_json({"type": "text-input", "text": "Start"})
            assert websocket.receive_json()["code"] == "daily-limit"
    assert agent.calls == 1


def test_one_users_limit_does_not_block_another() -> None:
    app = create_app(make_settings(coach_user_daily_replies=1), QuickAgent(), NamedVerifier())
    with TestClient(app) as client:
        for user in ("ann", "bob"):
            with connect(client) as websocket:
                sign_in(websocket, user)
                full_reply(websocket)


def test_counts_reset_at_utc_midnight_and_old_days_are_dropped() -> None:
    now = [datetime(2026, 1, 1, 23, 59, tzinfo=UTC)]
    guard = UsageGuard(1, 2, 0, clock=lambda: now[0])
    assert guard.start_reply("ann")
    assert not guard.start_reply("ann")
    assert guard.start_reply("bob")
    assert not guard.start_reply("cat")
    now[0] += timedelta(minutes=2)
    assert guard.start_reply("ann")
    assert set(guard._replies) == {"ann"}


def test_zero_means_no_limit() -> None:
    guard = UsageGuard(0, 0, 0)
    for _ in range(500):
        assert guard.start_reply("ann")
        assert guard.open_socket("ann")


def test_too_many_sockets_are_closed_and_slots_are_released() -> None:
    app = limited_app(QuickAgent(), coach_max_sockets_per_user=1)
    with TestClient(app) as client:
        with connect(client) as first:
            first.receive_json()
            with connect(client, "s2") as second:
                assert second.receive_json() == {
                    "type": "error",
                    "code": "too-many-sessions",
                    "message": "Cap is already open on your other screens. Close one, then try again.",
                }
                with pytest.raises(WebSocketDisconnect) as closed:
                    second.receive_json()
                assert closed.value.code == 1008
        with connect(client, "s3") as third:
            assert third.receive_json()["type"] == "ready"


@pytest.mark.parametrize("error", [WebSocketDisconnect(1006), RuntimeError("socket is gone")])
def test_slot_is_released_when_ready_cannot_be_sent(monkeypatch: pytest.MonkeyPatch, error) -> None:
    async def fail(self, data, mode="text"):
        raise error

    app = limited_app(QuickAgent(), coach_max_sockets_per_user=1)
    with TestClient(app) as client:
        with monkeypatch.context() as patch:
            patch.setattr(WebSocket, "send_json", fail)
            try:
                with connect(client):
                    pass
            except RuntimeError:
                pass
        with connect(client) as websocket:
            assert websocket.receive_json()["type"] == "ready"


LIMIT_NAMES = ("COACH_USER_DAILY_REPLIES", "COACH_TOTAL_DAILY_REPLIES", "COACH_MAX_SOCKETS_PER_USER")


@pytest.fixture
def clean_env(monkeypatch: pytest.MonkeyPatch) -> pytest.MonkeyPatch:
    for name in (*LIMIT_NAMES, "AGENT_PROVIDER", "CORS_ORIGINS", "AUTH_ISSUER"):
        monkeypatch.delenv(name, raising=False)
    return monkeypatch


def limits(settings: Settings) -> tuple[int, int, int]:
    return (
        settings.coach_user_daily_replies,
        settings.coach_total_daily_replies,
        settings.coach_max_sockets_per_user,
    )


def test_default_limits(clean_env: pytest.MonkeyPatch) -> None:
    assert limits(Settings.from_env()) == (100, 300, 3)
    assert limits(make_settings()) == (100, 300, 3)


def test_limits_can_be_set_and_blank_means_unset(clean_env: pytest.MonkeyPatch) -> None:
    clean_env.setenv("COACH_USER_DAILY_REPLIES", "5")
    clean_env.setenv("COACH_TOTAL_DAILY_REPLIES", "")
    clean_env.setenv("COACH_MAX_SOCKETS_PER_USER", "0")
    assert limits(Settings.from_env()) == (5, 300, 0)


def test_local_model_has_no_reply_limits_unless_set(clean_env: pytest.MonkeyPatch) -> None:
    clean_env.setenv("AGENT_PROVIDER", "ollama")
    assert limits(Settings.from_env()) == (0, 0, 3)
    clean_env.setenv("COACH_TOTAL_DAILY_REPLIES", "9")
    assert limits(Settings.from_env()) == (0, 9, 3)


@pytest.mark.parametrize("name", LIMIT_NAMES)
@pytest.mark.parametrize("value", ["-1", "1.5", "lots"])
def test_limits_must_be_whole_numbers(clean_env: pytest.MonkeyPatch, name: str, value: str) -> None:
    clean_env.setenv(name, value)
    with pytest.raises(ValueError, match=f"{name} must be a whole number"):
        Settings.from_env()


def test_public_site_must_keep_a_total_limit(clean_env: pytest.MonkeyPatch) -> None:
    clean_env.setenv("COACH_TOTAL_DAILY_REPLIES", "0")
    assert Settings.from_env().coach_total_daily_replies == 0
    clean_env.setenv("CORS_ORIGINS", "http://localhost:5173,https://cook.example.com")
    clean_env.setenv("AUTH_ISSUER", "https://sign-in.example.com")
    with pytest.raises(ValueError, match="COACH_TOTAL_DAILY_REPLIES"):
        Settings.from_env()
    clean_env.setenv("AGENT_PROVIDER", "ollama")
    assert Settings.from_env().coach_total_daily_replies == 0


def message(role: str, content: str) -> ChatMessage:
    return {"role": role, "content": content}


def size(history: list[ChatMessage]) -> int:
    return sum(len(item["content"].encode("utf-8")) for item in history)


def test_history_is_bounded_by_bytes_and_starts_with_the_user() -> None:
    assert MAX_HISTORY_BYTES == 16000
    history = [message(role, "é" * 1500) for _ in range(5) for role in ("user", "assistant")]
    history.append(message("user", "é" * 1500))
    trim_history(history)
    # Five 3000-byte messages fit, and the oldest of them is already a user message.
    assert len(history) == 5
    assert history[0]["role"] == "user"
    history.append(message("assistant", "é" * 1500))
    history.append(message("user", "x"))
    trim_history(history)
    assert history[0]["role"] == "user"
    assert size(history) <= MAX_HISTORY_BYTES
    assert history[-1]["content"] == "x"


def test_newest_message_is_kept_even_when_too_large() -> None:
    history = [message("user", "a"), message("assistant", "b"), message("user", "é" * 9000)]
    trim_history(history)
    assert history == [message("user", "é" * 9000)]


def test_model_receives_bounded_history() -> None:
    agent = QuickAgent()
    with TestClient(create_app(make_settings(), agent)) as client, connect(client) as websocket:
        websocket.receive_json()
        for _ in range(6):
            full_reply(websocket, "é" * 4000)
    last = agent.seen[-1]
    assert last[0]["role"] == "user"
    assert size(list(last)) <= MAX_HISTORY_BYTES


def test_broken_characters_never_reach_the_model() -> None:
    agent = QuickAgent()
    with TestClient(create_app(make_settings(), agent)) as client, connect(client) as websocket:
        websocket.receive_json()
        websocket.send_text('{"type": "text-input", "text": "Egg \\ud83d now"}')
        for _ in range(3):
            websocket.receive_json()
    assert agent.seen[-1][-1]["content"] == "Egg ? now"
