"""A garbled message must not end the cook's session or leave a reply running."""

from __future__ import annotations

import asyncio
import threading
from collections.abc import AsyncIterator, Sequence
from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import main
from app.contracts import ChatMessage
from app.main import create_app
from tests.test_api import FakeAgent, settings


ORIGIN = {"origin": "http://localhost:5173"}
INVALID_MESSAGE = {"type": "error", "code": "invalid-message", "message": "Messages must be JSON objects"}
BAD_TEXTS = [
    pytest.param("[1,2,3]", id="list"),
    pytest.param("42", id="number"),
    pytest.param('"text"', id="string"),
    pytest.param("null", id="null"),
    pytest.param("not json at all", id="not-json"),
    pytest.param("", id="empty"),
]


class SlowAgent(FakeAgent):
    chunks = tuple(f"step {number} " for number in range(10))

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        for chunk in self.chunks:
            yield chunk
            await asyncio.sleep(0.01)


class StalledAgent(FakeAgent):
    """Sends one chunk, then waits until it is cancelled and records that it was."""

    def __init__(self) -> None:
        self.cancelled = threading.Event()

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        try:
            yield "Confirm your station "
            await asyncio.sleep(3600)
        except (asyncio.CancelledError, GeneratorExit):
            self.cancelled.set()
            raise


@contextmanager
def connected(client: TestClient):
    with client.websocket_connect("/ws/coach/robust", headers=ORIGIN) as websocket:
        assert websocket.receive_json()["type"] == "ready"
        yield websocket


def assert_still_connected(websocket) -> None:
    websocket.send_json({"type": "heartbeat"})
    assert websocket.receive_json() == {"type": "heartbeat-ack"}


def start_reply(websocket) -> None:
    websocket.send_json({"type": "text-input", "text": "Start the egg test"})
    assert websocket.receive_json()["type"] == "assistant-start"


@pytest.mark.parametrize("bad_text", BAD_TEXTS)
def test_message_that_is_not_a_json_object_is_refused_and_connection_survives(bad_text: str) -> None:
    with TestClient(create_app(settings(), FakeAgent())) as client, connected(client) as websocket:
        websocket.send_text(bad_text)
        assert websocket.receive_json() == INVALID_MESSAGE
        assert_still_connected(websocket)


def test_message_nested_too_deep_to_read_is_refused_and_connection_survives() -> None:
    with TestClient(create_app(settings(), FakeAgent())) as client, connected(client) as websocket:
        websocket.send_text("[" * 100_000)
        assert websocket.receive_json() == INVALID_MESSAGE
        assert_still_connected(websocket)


def test_binary_frame_is_refused_and_connection_survives() -> None:
    with TestClient(create_app(settings(), FakeAgent())) as client, connected(client) as websocket:
        websocket.send_bytes(b"\x00\x01")
        assert websocket.receive_json() == INVALID_MESSAGE
        assert_still_connected(websocket)


def test_coaching_works_normally_after_a_bad_message() -> None:
    with TestClient(create_app(settings(), FakeAgent())) as client, connected(client) as websocket:
        websocket.send_text("not json at all")
        assert websocket.receive_json() == INVALID_MESSAGE
        start_reply(websocket)
        assert websocket.receive_json()["text"] == "Confirm your station "
        assert websocket.receive_json()["text"] == "is clear."
        assert websocket.receive_json()["type"] == "assistant-complete"


def test_bad_message_during_a_reply_does_not_stop_the_reply() -> None:
    with TestClient(create_app(settings(), SlowAgent())) as client, connected(client) as websocket:
        start_reply(websocket)
        websocket.send_text("[1,2,3]")
        events = []
        while not events or events[-1]["type"] != "assistant-complete":
            events.append(websocket.receive_json())
        assert INVALID_MESSAGE in events
        assert events[-1]["text"] == "".join(SlowAgent.chunks).strip()
        assert_still_connected(websocket)


def test_closing_the_socket_mid_reply_cancels_the_reply() -> None:
    agent = StalledAgent()
    with TestClient(create_app(settings(), agent)) as client:
        with connected(client) as websocket:
            start_reply(websocket)
            assert websocket.receive_json()["type"] == "text-delta"
        assert agent.cancelled.wait(timeout=2)


def test_server_error_mid_reply_still_cancels_the_reply(monkeypatch: pytest.MonkeyPatch) -> None:
    def broken_decoder(data_url: str, max_bytes: int) -> tuple[str, bytes]:
        raise RuntimeError("unexpected failure")

    monkeypatch.setattr(main, "_decode_camera_frame", broken_decoder)
    agent = StalledAgent()
    with TestClient(create_app(settings(), agent)) as client:
        with pytest.raises(RuntimeError, match="unexpected failure"):
            with connected(client) as websocket:
                start_reply(websocket)
                assert websocket.receive_json()["type"] == "text-delta"
                websocket.send_json({"type": "camera-frame"})
                websocket.receive_json()
        assert agent.cancelled.wait(timeout=2)


class RefusingVerifier:
    async def verify(self, token: str) -> str:
        raise AssertionError("A message that is not a sign-in must never reach the verifier")


@pytest.mark.parametrize("first_message", BAD_TEXTS)
def test_bad_first_message_still_requires_sign_in_and_closes(first_message: str) -> None:
    app = create_app(settings(), FakeAgent(), RefusingVerifier())
    with TestClient(app) as client, client.websocket_connect("/ws/coach/locked", headers=ORIGIN) as websocket:
        websocket.send_text(first_message)
        assert websocket.receive_json()["code"] == "auth-required"
        with pytest.raises(WebSocketDisconnect) as closed:
            websocket.receive_json()
        assert closed.value.code == 1008


UNREADABLE_TEXT = {"type": "error", "code": "invalid-message", "message": "Message text is not readable"}


def send_frame_without_text(websocket) -> None:
    """A binary frame as the ASGI spec allows it: the text key is there and holds nothing."""
    websocket.send({"type": "websocket.receive", "text": None, "bytes": b"\x00\x01"})


@pytest.mark.parametrize(
    "send_first",
    [
        pytest.param(lambda websocket: websocket.send_text("[" * 100_000), id="nested-too-deep"),
        pytest.param(send_frame_without_text, id="no-text"),
        pytest.param(lambda websocket: websocket.send_bytes(b"\x00\x01"), id="binary-only"),
    ],
)
def test_unreadable_first_frame_requires_sign_in_and_starts_no_session(send_first) -> None:
    app = create_app(settings(), FakeAgent(), RefusingVerifier())
    with TestClient(app) as client, client.websocket_connect("/ws/coach/locked", headers=ORIGIN) as websocket:
        send_first(websocket)
        # The first thing back is the refusal, never "ready".
        assert websocket.receive_json()["code"] == "auth-required"
        with pytest.raises(WebSocketDisconnect) as closed:
            websocket.receive_json()
        assert closed.value.code == 1008


def test_frame_with_no_text_is_refused_and_connection_survives() -> None:
    with TestClient(create_app(settings(), FakeAgent())) as client, connected(client) as websocket:
        send_frame_without_text(websocket)
        assert websocket.receive_json() == INVALID_MESSAGE
        assert_still_connected(websocket)


class StrictAgent(FakeAgent):
    """Records what it is given and, like a real client, cannot send text that will not encode."""

    def __init__(self) -> None:
        self.given: list[list[str]] = []

    async def stream_reply(self, messages: Sequence[ChatMessage]) -> AsyncIterator[str]:
        self.given.append([message["content"] for message in messages])
        for message in messages:
            message["content"].encode("utf-8")
        yield "Heard, Chef."


def test_text_that_cannot_be_encoded_is_refused_and_the_session_still_answers() -> None:
    agent = StrictAgent()
    with TestClient(create_app(settings(), agent)) as client, connected(client) as websocket:
        websocket.send_text('{"type": "text-input", "text": "half an emoji \\ud83d"}')
        first = websocket.receive_json()
        assert first == UNREADABLE_TEXT
        websocket.send_json({"type": "text-input", "text": "Start the egg test"})
        assert websocket.receive_json()["type"] == "assistant-start"
        assert websocket.receive_json()["text"] == "Heard, Chef."
        assert websocket.receive_json()["type"] == "assistant-complete"
    assert agent.given == [["Start the egg test"]]
