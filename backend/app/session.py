from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import UTC, datetime

from .contracts import ChatMessage


# The whole history is re-sent on every turn, so it has to stop growing.
MAX_HISTORY_BYTES = 16000


def trim_history(history: list[ChatMessage]) -> None:
    """Drop the oldest messages in place. The newest is always kept."""
    start = len(history)
    total = 0
    while start > 0:
        # surrogatepass: client text can hold lone surrogates, and measuring it must not fail.
        total += len(history[start - 1]["content"].encode("utf-8", "surrogatepass"))
        if total > MAX_HISTORY_BYTES and start < len(history):
            break
        start -= 1
    while start < len(history) - 1 and history[start]["role"] != "user":
        start += 1
    del history[:start]


@dataclass(slots=True)
class CameraFrameMetadata:
    mime_type: str
    byte_count: int
    received_at: str = field(default_factory=lambda: datetime.now(UTC).isoformat())


@dataclass(slots=True)
class CoachSession:
    session_id: str
    history: list[ChatMessage] = field(default_factory=list)
    latest_camera_frame: CameraFrameMetadata | None = None
    response_task: asyncio.Task[None] | None = None
    generation: int = 0
    # The topic of the fixed safety answer Cap gave last, or None after a model's reply.
    safety_topic: str | None = None

    async def interrupt(self) -> bool:
        self.generation += 1
        task = self.response_task
        if task is None or task.done():
            return False
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass
        finally:
            if self.response_task is task:
                self.response_task = None
        return True
