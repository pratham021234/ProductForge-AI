import time
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from app.core.logger import logger
from app.core.redis import redis_manager
from app.db.session import get_db

router = APIRouter(prefix="/health", tags=["health"])


@router.get("")
@router.get("/")
@router.get("/liveness")
async def liveness():
    return {"status": "ok"}


@router.get("/readiness")
async def readiness(db: AsyncSession = Depends(get_db)):
    health_status = {"status": "ok", "components": {}}
    start_time = time.time()

    try:
        await db.execute(text("SELECT 1"))
        health_status["components"]["database"] = "ok"
    except Exception as e:
        logger.error(f"Database readiness check failed: {e}")
        health_status["status"] = "degraded"
        health_status["components"]["database"] = "error"

    try:
        if await redis_manager.ping():
            health_status["components"]["redis"] = "ok"
        else:
            health_status["components"]["redis"] = "disconnected"
    except Exception as e:
        logger.error(f"Redis readiness check failed: {e}")
        health_status["status"] = "degraded"
        health_status["components"]["redis"] = "error"

    health_status["uptime_ms"] = int((time.time() - start_time) * 1000)
    return health_status
