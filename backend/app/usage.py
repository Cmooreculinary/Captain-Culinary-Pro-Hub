from __future__ import annotations

from collections import Counter
from collections.abc import Callable
from datetime import UTC, date, datetime


class UsageGuard:
    """In-memory limits on replies per UTC day and on open sockets. A limit of 0 means none.

    Counts live in this process only, so they reset when the server restarts.
    """

    def __init__(
        self,
        user_daily_replies: int,
        total_daily_replies: int,
        max_sockets_per_user: int,
        clock: Callable[[], datetime] = lambda: datetime.now(UTC),
    ) -> None:
        self._user_daily_replies = user_daily_replies
        self._total_daily_replies = total_daily_replies
        self._max_sockets_per_user = max_sockets_per_user
        self._clock = clock
        self._day: date | None = None
        self._replies: Counter[str] = Counter()
        self._sockets: Counter[str] = Counter()

    def start_reply(self, user_id: str) -> bool:
        """Count one reply, or return False without counting if a limit is already reached."""
        today = self._clock().astimezone(UTC).date()
        if today != self._day:
            self._day = today
            self._replies.clear()
        if self._user_daily_replies and self._replies[user_id] >= self._user_daily_replies:
            return False
        if self._total_daily_replies and self._replies.total() >= self._total_daily_replies:
            return False
        self._replies[user_id] += 1
        return True

    def open_socket(self, user_id: str) -> bool:
        if self._max_sockets_per_user and self._sockets[user_id] >= self._max_sockets_per_user:
            return False
        self._sockets[user_id] += 1
        return True

    def close_socket(self, user_id: str) -> None:
        self._sockets[user_id] -= 1
        if self._sockets[user_id] <= 0:
            del self._sockets[user_id]
