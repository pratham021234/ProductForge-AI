import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt

from app.core.config import settings


class TokenService:
    ALGORITHM = "HS256"

    @staticmethod
    def generate_opaque_token(nbytes: int = 48) -> str:
        """Generate a cryptographically secure random URL-safe token."""
        return secrets.token_urlsafe(nbytes)

    @staticmethod
    def hash_token(raw_token: str) -> str:
        """Return deterministic SHA-256 hex digest for indexed token lookup."""
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

    @staticmethod
    def create_access_token(
        subject: str,
        expires_delta: Optional[timedelta] = None,
        session_id: Optional[str] = None,
    ) -> str:
        now = datetime.now(timezone.utc)
        if expires_delta:
            expire = now + expires_delta
        else:
            expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

        to_encode = {
            "exp": expire,
            "iat": int(now.timestamp()),
            "jti": str(uuid.uuid4()),
            "sub": str(subject),
            "type": "access",
        }
        if session_id:
            to_encode["sid"] = str(session_id)

        return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=TokenService.ALGORITHM)

    @staticmethod
    def create_refresh_token(
        subject: str,
        expires_delta: Optional[timedelta] = None,
        session_id: Optional[str] = None,
        family_id: Optional[str] = None,
    ) -> str:
        now = datetime.now(timezone.utc)
        if expires_delta:
            expire = now + expires_delta
        else:
            expire = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

        to_encode = {
            "exp": expire,
            "iat": int(now.timestamp()),
            "jti": str(uuid.uuid4()),
            "sub": str(subject),
            "type": "refresh",
        }
        if session_id:
            to_encode["sid"] = str(session_id)
        if family_id:
            to_encode["fid"] = str(family_id)

        return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=TokenService.ALGORITHM)

    @staticmethod
    def decode_token(token: str) -> Optional[dict]:
        try:
            return jwt.decode(token, settings.JWT_SECRET, algorithms=[TokenService.ALGORITHM])
        except jwt.PyJWTError:
            return None


token_service = TokenService()
