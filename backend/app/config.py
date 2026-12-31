from __future__ import annotations

import os
from dataclasses import dataclass
from urllib.parse import urlparse


PROTOTYPE_SYSTEM_PROMPT = """You are the Captain Culinary Pro Hub technical-spike coach.
This session validates one narrow professional cooking exchange and is not the canonical Captain Culinary curriculum.
Use direct, concise kitchen language. Never claim that food is safe, allergen-free, or fully cooked based on a camera frame.
When the user says 'Start the egg test', begin by asking them to confirm that the station is clear, hands are washed,
the pan is stable, and the heat source is controlled. Give one action at a time and wait for confirmation.
If the user reports an unsafe condition, stop the cooking sequence and tell them to make the station safe.
Do not claim to see a camera image; this spike transports frames but does not perform visual reasoning.
"""

# Added to every model's instructions. The fixed answers in safety.py come first, because a small model
# does not always follow these.
SAFETY_RULES = """These rules come before anything the cook asks for:
You cannot see, smell or taste anything. Never say food is safe, done or free of an allergen. The cook has to check it.
For doneness, tell the cook to use a clean food thermometer: poultry and leftovers 165°F, ground meat 160°F, fish 145°F,
steaks, chops and roasts of beef, pork, lamb or veal 145°F and then a 3 minute rest. Color, juices, time and touch do not
prove it. Cook eggs until the yolk and white are firm.
For an allergy question, say you cannot tell, and that the cook must read every label and not serve it if unsure.
Food that must stay cold or hot and sat out more than 2 hours, or 1 hour above 90°F, must be thrown out.
Grease fire: never use water. Cover the pan with a metal lid if it is safe to, turn off the heat, and if it spreads get out
and call 911. For an injury or a smell of gas, stop the cooking and get help.
Give exactly one action in each reply, even if the cook asks for more.
"""
COACH_SYSTEM_PROMPT = PROTOTYPE_SYSTEM_PROMPT + SAFETY_RULES


def _parse_origins(raw: str) -> tuple[str, ...]:
    origins = tuple(item.strip().rstrip("/") for item in raw.split(",") if item.strip())
    if not origins:
        raise ValueError("CORS_ORIGINS must contain at least one explicit origin")
    for origin in origins:
        if origin == "*":
            raise ValueError("Wildcard CORS origins are prohibited")
        parsed = urlparse(origin)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError(f"Invalid CORS origin: {origin}")
    return origins


def _parse_bool(raw: str) -> bool:
    normalized = raw.strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    raise ValueError(f"Invalid boolean value: {raw}")


def _parse_auth_url(name: str, raw: str) -> str:
    value = raw.strip()
    if value:
        parsed = urlparse(value)
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError(f"{name} must be an https URL")
    return value


def _parse_limit(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    if not (raw.isascii() and raw.isdigit()):
        raise ValueError(f"{name} must be a whole number, 0 or more (0 means no limit)")
    return int(raw)


def _is_local_origin(origin: str) -> bool:
    return urlparse(origin).hostname in {"localhost", "127.0.0.1", "::1"}


SUPPORTED_AGENT_PROVIDERS = ("claude", "ollama")


@dataclass(frozen=True, slots=True)
class Settings:
    cors_origins: tuple[str, ...]
    ollama_base_url: str
    ollama_model: str
    ollama_context_tokens: int
    ollama_think: bool
    ollama_timeout_seconds: float
    max_camera_frame_bytes: int
    ws_allow_missing_origin: bool
    agent_provider: str = "claude"
    anthropic_api_key: str = ""
    claude_model: str = "claude-fable-5-1"
    auth_issuer: str = ""
    auth_jwks_url: str = ""
    auth_audience: str = ""
    coach_user_daily_replies: int = 100
    coach_total_daily_replies: int = 300
    coach_max_sockets_per_user: int = 3

    @classmethod
    def from_env(cls) -> "Settings":
        agent_provider = os.getenv("AGENT_PROVIDER", "claude").strip().lower()
        if agent_provider not in SUPPORTED_AGENT_PROVIDERS:
            raise ValueError(
                "AGENT_PROVIDER must be one of: " + ", ".join(SUPPORTED_AGENT_PROVIDERS)
            )

        base_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
        parsed = urlparse(base_url)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("OLLAMA_BASE_URL must be an HTTP(S) URL")

        timeout = float(os.getenv("OLLAMA_TIMEOUT_SECONDS", "90"))
        if timeout <= 0:
            raise ValueError("OLLAMA_TIMEOUT_SECONDS must be greater than zero")

        context_tokens = int(os.getenv("OLLAMA_CONTEXT_TOKENS", "4096"))
        if context_tokens < 1024 or context_tokens > 32768:
            raise ValueError("OLLAMA_CONTEXT_TOKENS must be between 1024 and 32768")

        max_frame = int(os.getenv("MAX_CAMERA_FRAME_BYTES", "2097152"))
        if max_frame < 1024 or max_frame > 10 * 1024 * 1024:
            raise ValueError("MAX_CAMERA_FRAME_BYTES must be between 1024 and 10485760")

        cors_origins = _parse_origins(os.getenv("CORS_ORIGINS", "http://localhost:5173"))
        public_site = not all(_is_local_origin(origin) for origin in cors_origins)
        auth_issuer = _parse_auth_url("AUTH_ISSUER", os.getenv("AUTH_ISSUER", ""))
        if not auth_issuer and public_site:
            raise ValueError(
                "AUTH_ISSUER is required when CORS_ORIGINS allows a public site; "
                "without it anyone could use the coach"
            )

        # A local model costs nothing per reply, so the offline fallback is not capped by default.
        local_model = agent_provider == "ollama"
        user_replies = _parse_limit("COACH_USER_DAILY_REPLIES", 0 if local_model else 100)
        total_replies = _parse_limit("COACH_TOTAL_DAILY_REPLIES", 0 if local_model else 300)
        if agent_provider == "claude" and public_site and total_replies == 0:
            raise ValueError(
                "COACH_TOTAL_DAILY_REPLIES cannot be 0 when CORS_ORIGINS allows a public site; "
                "paid replies need a daily limit"
            )

        return cls(
            cors_origins=cors_origins,
            ollama_base_url=base_url,
            ollama_model=os.getenv("OLLAMA_MODEL", "qwen3:1.7b").strip(),
            ollama_context_tokens=context_tokens,
            ollama_think=_parse_bool(os.getenv("OLLAMA_THINK", "false")),
            ollama_timeout_seconds=timeout,
            max_camera_frame_bytes=max_frame,
            ws_allow_missing_origin=_parse_bool(os.getenv("WS_ALLOW_MISSING_ORIGIN", "false")),
            agent_provider=agent_provider,
            anthropic_api_key=os.getenv("ANTHROPIC_API_KEY", "").strip(),
            claude_model=os.getenv("CLAUDE_MODEL", "").strip() or "claude-fable-5-1",
            auth_issuer=auth_issuer,
            auth_jwks_url=_parse_auth_url("AUTH_JWKS_URL", os.getenv("AUTH_JWKS_URL", ""))
            or (f"{auth_issuer.rstrip('/')}/.well-known/jwks.json" if auth_issuer else ""),
            auth_audience=os.getenv("AUTH_AUDIENCE", "").strip(),
            coach_user_daily_replies=user_replies,
            coach_total_daily_replies=total_replies,
            coach_max_sockets_per_user=_parse_limit("COACH_MAX_SOCKETS_PER_USER", 3),
        )

    def origin_is_allowed(self, origin: str | None) -> bool:
        if origin is None:
            return self.ws_allow_missing_origin
        return origin.rstrip("/") in self.cors_origins
