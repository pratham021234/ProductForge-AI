from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "ProductForge AI API"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/productforge"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    SECRET_KEY: str = "super-secret-key"
    JWT_SECRET: str = "super-secret-jwt-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 11520
    
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]
    
    LOG_LEVEL: str = "INFO"
    RATE_LIMIT_GLOBAL: str = "100/minute"
    
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-1.5-pro"
    
    OPENAI_API_KEY: str = ""
    QDRANT_URL: str = ""
    
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
