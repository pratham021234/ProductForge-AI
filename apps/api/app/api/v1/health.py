from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.db.session import get_db
from app.core.redis import redis_manager
import time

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
    
    # DB Check
    try:
        await db.execute(text("SELECT 1"))
        health_status["components"]["database"] = "ok"
    except Exception as e:
        health_status["status"] = "degraded"
        health_status["components"]["database"] = f"error: {str(e)}"
        
    # Redis Check
    try:
        if redis_manager.client:
            await redis_manager.client.ping()
            health_status["components"]["redis"] = "ok"
        else:
            health_status["components"]["redis"] = "disconnected"
    except Exception as e:
        health_status["status"] = "degraded"
        health_status["components"]["redis"] = f"error: {str(e)}"
        
    health_status["uptime_ms"] = int((time.time() - start_time) * 1000)
    
    return health_status
