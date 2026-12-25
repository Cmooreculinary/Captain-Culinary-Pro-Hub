from __future__ import annotations

import asyncio
from typing import Protocol

import jwt

from .config import Settings


# Asymmetric only: a shared-secret algorithm would let the public key forge tokens.
ALLOWED_ALGORITHMS = ("RS256", "ES256")
CLOCK_LEEWAY_SECONDS = 10


class AuthError(Exception):
    """The sign-in token is missing, expired, forged, or meant for another app."""


class TokenVerifier(Protocol):
    async def verify(self, token: str) -> str:
        """Return the signed-in user's id, or raise AuthError."""


class JwksTokenVerifier:
    """Verify session tokens from any provider that publishes a JWKS (Clerk, Supabase, Firebase)."""

    def __init__(self, settings: Settings, jwks_client: jwt.PyJWKClient | None = None) -> None:
        self._settings = settings
        self._jwks_client = jwks_client or jwt.PyJWKClient(settings.auth_jwks_url, timeout=5)

    async def verify(self, token: str) -> str:
        # The key lookup may make a blocking HTTP request, so keep it off the event loop.
        return await asyncio.to_thread(self._verify, token)

    def _verify(self, token: str) -> str:
        audience = self._settings.auth_audience or None
        try:
            key = self._jwks_client.get_signing_key_from_jwt(token)
            claims = jwt.decode(
                token,
                key.key,
                algorithms=ALLOWED_ALGORITHMS,
                issuer=self._settings.auth_issuer,
                audience=audience,
                leeway=CLOCK_LEEWAY_SECONDS,
                options={"require": ["exp", "iss", "sub"], "verify_aud": audience is not None},
            )
        except jwt.PyJWTError as exc:
            raise AuthError("The sign-in token could not be verified") from exc

        # Clerk names the site a token was issued to; reject tokens minted for another site.
        authorized_party = claims.get("azp")
        if authorized_party is not None and authorized_party not in self._settings.cors_origins:
            raise AuthError("The sign-in token was issued for another site")
        if not claims["sub"]:
            raise AuthError("The sign-in token names no user")
        return claims["sub"]


def create_token_verifier(settings: Settings) -> TokenVerifier | None:
    return JwksTokenVerifier(settings) if settings.auth_issuer else None
