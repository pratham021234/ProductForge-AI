from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


INSECURE_SECRET_VALUES = {
    "",
    "super-secret-key",
    "super-secret-key-change-in-production",
    "super-secret-jwt-change-in-production",
    "changeme",
    "secret",
}


class Settings(BaseSettings):
    PROJECT_NAME: str = "ProductForge AI API"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/productforge"
    REDIS_URL: str = "redis://localhost:6379/0"

    SECRET_KEY: str = "super-secret-key"
    JWT_SECRET: str = "super-secret-jwt-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    EMAIL_VERIFICATION_EXPIRE_HOURS: int = 24
    PASSWORD_RESET_EXPIRE_MINUTES: int = 30

    AUTH_COOKIE_SECURE: bool = False
    AUTH_COOKIE_SAMESITE: str = "lax"

    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    LOG_LEVEL: str = "INFO"
    RATE_LIMIT_GLOBAL: str = "100/minute"
    RATE_LIMIT_AUTH: str = "10/minute"
    RATE_LIMIT_ENABLED: bool = True

    EMAIL_BACKEND: str = "console"  # "console" | "smtp"
    EMAIL_FROM: str = "no-reply@productforge.ai"
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_USE_TLS: bool = True
    FRONTEND_URL: str = "http://localhost:3000"

    AVATAR_UPLOAD_DIR: str = "public/avatars"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-1.5-pro"

    OPENAI_API_KEY: str = ""
    QDRANT_URL: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    def validate_production_settings(self) -> None:
        """Fail fast on insecure defaults when running in production."""
        env = self.ENVIRONMENT.strip().lower()
        if env != "production":
            return

        if (
            self.SECRET_KEY.strip() in INSECURE_SECRET_VALUES
            or "change-in-production" in self.SECRET_KEY.lower()
            or len(self.SECRET_KEY.strip()) < 32
        ):
            raise RuntimeError("Insecure or missing SECRET_KEY in production environment.")

        if (
            self.JWT_SECRET.strip() in INSECURE_SECRET_VALUES
            or "change-in-production" in self.JWT_SECRET.lower()
            or len(self.JWT_SECRET.strip()) < 32
        ):
            raise RuntimeError("Insecure or missing JWT_SECRET in production environment.")

        if not self.CORS_ORIGINS or any(origin.strip() == "*" for origin in self.CORS_ORIGINS):
            raise RuntimeError("CORS_ORIGINS must contain explicit non-wildcard origins in production.")

        if not self.AUTH_COOKIE_SECURE:
            raise RuntimeError("AUTH_COOKIE_SECURE must be True in production.")

        if self.EMAIL_BACKEND.lower() == "smtp" and not self.SMTP_HOST.strip():
            raise RuntimeError("SMTP_HOST must be configured when EMAIL_BACKEND=smtp in production.")


settings = Settings()
