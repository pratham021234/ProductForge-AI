import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.api_v1 import app as api_router
from app.core.config import settings
from app.core.exceptions import setup_exception_handlers
from app.core.logger import logger
from app.core.rate_limit import rate_limit_middleware
from app.core.redis import redis_manager
from app.db.session import engine
from app.ml.utils.exceptions import ModelNotAvailableException, PredictionValidationException


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings.validate_production_settings()
    os.makedirs(os.path.abspath(settings.AVATAR_UPLOAD_DIR), exist_ok=True)
    await redis_manager.connect(raise_on_error=False)
    logger.info("ProductForge AI API startup complete (environment=%s).", settings.ENVIRONMENT)
    try:
        yield
    finally:
        await redis_manager.close()
        await engine.dispose()
        logger.info("ProductForge AI API shutdown complete.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# Explicit CORS origins (never wildcard '*' with allow_credentials=True)
allowed_origins = [origin for origin in settings.CORS_ORIGINS if origin.strip() and origin.strip() != "*"]
if not allowed_origins:
    allowed_origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Organization-ID", "X-Request-ID"],
)

app.middleware("http")(rate_limit_middleware)
setup_exception_handlers(app)

avatar_dir = os.path.abspath(settings.AVATAR_UPLOAD_DIR)
os.makedirs(avatar_dir, exist_ok=True)
app.mount("/static/avatars", StaticFiles(directory=avatar_dir), name="avatars")

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.exception_handler(ModelNotAvailableException)
async def model_not_available_exception_handler(request: Request, exc: ModelNotAvailableException):
    logging.error(f"ModelNotAvailableException: {exc.message}")
    return JSONResponse(
        status_code=503,
        content={"message": exc.message, "status": "infrastructure_ready", "error_code": "MODEL_PENDING"},
    )


@app.exception_handler(PredictionValidationException)
async def prediction_validation_exception_handler(request: Request, exc: PredictionValidationException):
    return JSONResponse(
        status_code=400,
        content={"message": exc.message, "error_code": "VALIDATION_FAILED"},
    )
