import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.api.api_v1 import app as api_router
from app.ml.utils.exceptions import ModelNotAvailableException, PredictionValidationException
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

# Register custom exceptions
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
