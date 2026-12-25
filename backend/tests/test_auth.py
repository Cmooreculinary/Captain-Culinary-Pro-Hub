from __future__ import annotations

import time
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import main
from app.auth import AuthError, JwksTokenVerifier, create_token_verifier
from app.config import Settings
from app.main import create_app
from tests.test_api import FakeAgent
from tests.test_safety_invariants import make_settings


ISSUER = "https://sign-in.example.com"
SITE = "https://cook.example.com"
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
OTHER_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


def token(key=KEY, algorithm: str = "RS256", **overrides) -> str:
    claims = {"iss": ISSUER, "sub": "user_1", "azp": SITE, "exp": int(time.time()) + 60, **overrides}
    return jwt.encode({k: v for k, v in claims.items() if v is not None}, key, algorithm=algorithm)


def verifier(**overrides) -> JwksTokenVerifier:
    """A verifier whose published key is KEY, with no network involved."""

    def published_key(raw: str) -> SimpleNamespace:
        jwt.get_unverified_header(raw)
        return SimpleNamespace(key=KEY.public_key())

    return JwksTokenVerifier(
        make_settings(cors_origins=(SITE,), auth_issuer=ISSUER, **overrides),
        SimpleNamespace(get_signing_key_from_jwt=published_key),
    )


@pytest.mark.anyio
async def test_valid_token_returns_the_user() -> None:
    assert await verifier().verify(token()) == "user_1"


@pytest.mark.anyio
async def test_provider_without_azp_is_accepted() -> None:
    assert await verifier().verify(token(azp=None)) == "user_1"


@pytest.mark.anyio
@pytest.mark.parametrize(
    "bad_token",
    [
        pytest.param("not-a-token", id="garbage"),
        pytest.param("", id="empty"),
        pytest.param(token(key=OTHER_KEY), id="forged-signature"),
        pytest.param(token(key="s" * 32, algorithm="HS256"), id="shared-secret"),
        pytest.param(token(key=None, algorithm="none"), id="unsigned"),
        pytest.param(token(exp=int(time.time()) - 60), id="expired"),
        pytest.param(token(exp=None), id="never-expires"),
        pytest.param(token(iss="https://evil.example.com"), id="other-issuer"),
        pytest.param(token(azp="https://evil.example.com"), id="other-site"),
        pytest.param(token(sub=None), id="no-user"),
        pytest.param(token(sub=""), id="blank-user"),
    ],
)
async def test_bad_tokens_are_rejected(bad_token: str) -> None:
    with pytest.raises(AuthError):
        await verifier().verify(bad_token)


@pytest.mark.anyio
async def test_audience_is_enforced_when_configured() -> None:
    strict = verifier(auth_audience="pro-hub")
    assert await strict.verify(token(aud="pro-hub")) == "user_1"
    for wrong in ("other-app", None):
        with pytest.raises(AuthError):
            await strict.verify(token(aud=wrong))


def connect(client: TestClient):
    return client.websocket_connect("/ws/coach/s1", headers={"origin": SITE})


def locked_app():
    return create_app(make_settings(cors_origins=(SITE,)), FakeAgent(), verifier())


def test_signed_in_user_reaches_the_coach() -> None:
    with TestClient(locked_app()) as client, connect(client) as websocket:
        websocket.send_json({"type": "auth", "token": token()})
        assert websocket.receive_json()["type"] == "ready"
        websocket.send_json({"type": "text-input", "text": "Start the egg test"})
        assert websocket.receive_json()["type"] == "assistant-start"


@pytest.mark.parametrize(
    "first_message",
    [
        '{"type": "text-input", "text": "Start the egg test"}',
        '{"type": "auth"}',
        '{"type": "auth", "token": 7}',
        '{"type": "auth", "token": "forged"}',
        '["auth"]',
        "not json",
    ],
)
def test_strangers_are_turned_away_before_the_coach(first_message: str) -> None:
    with TestClient(locked_app()) as client, connect(client) as websocket:
        websocket.send_text(first_message)
        assert websocket.receive_json()["code"] == "auth-required"
        with pytest.raises(WebSocketDisconnect) as closed:
            websocket.receive_json()
        assert closed.value.code == 1008


def test_silent_connection_is_dropped(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(main, "AUTH_TIMEOUT_SECONDS", 0.05)
    with TestClient(locked_app()) as client, connect(client) as websocket:
        assert websocket.receive_json()["code"] == "auth-required"


def test_hanging_up_before_signing_in_is_harmless() -> None:
    with TestClient(locked_app()) as client:
        with connect(client):
            pass
        assert client.get("/health").status_code == 200


def test_public_site_refuses_to_start_without_sign_in(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", f"http://localhost:5173,{SITE}")
    monkeypatch.delenv("AUTH_ISSUER", raising=False)
    with pytest.raises(ValueError, match="AUTH_ISSUER is required"):
        Settings.from_env()


def test_public_site_starts_with_sign_in(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", SITE)
    monkeypatch.setenv("AUTH_ISSUER", ISSUER)
    settings = Settings.from_env()
    assert settings.auth_jwks_url == f"{ISSUER}/.well-known/jwks.json"
    assert isinstance(create_token_verifier(settings), JwksTokenVerifier)


def test_localhost_needs_no_sign_in(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5173")
    monkeypatch.delenv("AUTH_ISSUER", raising=False)
    assert create_token_verifier(Settings.from_env()) is None


def test_sign_in_address_must_be_https(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("AUTH_ISSUER", "http://sign-in.example.com")
    with pytest.raises(ValueError, match="AUTH_ISSUER must be an https URL"):
        Settings.from_env()
