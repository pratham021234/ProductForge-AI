import jwt
from datetime import datetime, timedelta, timezone
from typing import Optional
from app.core.config import settings

class TokenService:
    ALGORITHM = "HS256"
    
    @staticmethod
    def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
        if expires_delta:
            expire = datetime.now(timezone.utc) + expires_delta
        else:
            expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode = {"exp": expire, "sub": str(subject), "type": "access"}
        encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=TokenService.ALGORITHM)
        return encoded_jwt

    @staticmethod
    def create_refresh_token(subject: str) -> str:
        expire = datetime.now(timezone.utc) + timedelta(days=7)
        to_encode = {"exp": expire, "sub": str(subject), "type": "refresh"}
        encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=TokenService.ALGORITHM)
        return encoded_jwt

    @staticmethod
    def decode_token(token: str) -> Optional[dict]:
        try:
            decoded_token = jwt.decode(token, settings.JWT_SECRET, algorithms=[TokenService.ALGORITHM])
            return decoded_token
        except jwt.PyJWTError:
            return None

token_service = TokenService()
