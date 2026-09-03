from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
import time
from app.core.redis import redis_manager
from app.core.config import settings

async def rate_limit_middleware(request: Request, call_next):
    # Skip health checks
    if request.url.path.startswith("/api/v1/health"):
        return await call_next(request)
        
    client_ip = request.client.host
    key = f"rate_limit:{client_ip}"
    
    if redis_manager.client:
        current_time = int(time.time())
        window = 60 # 1 minute
        max_requests = int(settings.RATE_LIMIT_GLOBAL.split('/')[0])
        
        async with redis_manager.client.pipeline(transaction=True) as pipe:
            pipe.zremrangebyscore(key, 0, current_time - window)
            pipe.zcard(key)
            pipe.zadd(key, {str(current_time): current_time})
            pipe.expire(key, window)
            results = await pipe.execute()
            
            request_count = results[1]
            if request_count >= max_requests:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Please try again later."}
                )
    
    return await call_next(request)
