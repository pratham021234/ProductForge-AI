from app.services.password import PasswordService, pwd_context
from app.services.token import token_service
from app.dependencies.auth import get_current_user

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return PasswordService.verify_password(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return PasswordService.get_password_hash(password)

def create_access_token(subject: str, expires_delta=None) -> str:
    return token_service.create_access_token(subject, expires_delta)

__all__ = [
    "verify_password",
    "get_password_hash",
    "create_access_token",
    "get_current_user",
    "pwd_context",
]
