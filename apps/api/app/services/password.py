import re
import bcrypt


class _BcryptCompatContext:
    """Backward-compatible wrapper replacing broken passlib+bcrypt>=4.1 CryptContext."""

    @staticmethod
    def hash(password: str) -> str:
        secret = password.encode("utf-8")
        if len(secret) > 72:
            raise ValueError("Password must not exceed 72 UTF-8 bytes")
        return bcrypt.hashpw(secret, bcrypt.gensalt()).decode("utf-8")

    @staticmethod
    def verify(plain_password: str, hashed_password: str) -> bool:
        try:
            secret = plain_password.encode("utf-8")
            if len(secret) > 72:
                return False
            return bcrypt.checkpw(secret, hashed_password.encode("utf-8"))
        except Exception:
            return False


pwd_context = _BcryptCompatContext()


class PasswordService:
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def get_password_hash(password: str) -> str:
        return pwd_context.hash(password)

    @staticmethod
    def validate_strength(password: str) -> bool:
        if len(password) < 8 or len(password.encode("utf-8")) > 72:
            return False
        if not re.search(r"[A-Z]", password):
            return False
        if not re.search(r"[a-z]", password):
            return False
        if not re.search(r"[0-9]", password):
            return False
        if not re.search(r"[\W_]", password):
            return False
        return True


password_service = PasswordService()
