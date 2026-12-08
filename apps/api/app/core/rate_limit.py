import time
import uuid
from collections import defaultdict, deque
from threading import Lock
from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.redis import redis_manager
from app.core.config import settings


def _parse_rate_limit(spec: str, default_limit: int = 100) -> tuple[int, int]:
    try:
        count_str, period = spec.strip().lower().split("/", 1)
        count = max(1, int(count_str))
        if period.startswith("sec"):
            window = 1
        elif period.startswith("hour"):
            window = 3600
        else:
            window = 60
        return count, window
    except Exception:
        return default_limit, 60


class InMemorySlidingWindowLimiter:
    """Thread-safe local sliding window fallback when Redis is unavailable."""

    def __init__(self) -> None:
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def allow(self, key: str, max_requests: int, window_seconds: int) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= max_requests:
                retry_after = max(1, int(bucket[0] + window_seconds - now))
                return False, retry_after
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()


in_memory_rate_limiter = InMemorySlidingWindowLimiter()


def _select_limit_for_path(path: str) -> tuple[str, int, int]:
    auth_prefixes = (
        f"{settings.API_V1_STR}/auth/login",
        f"{settings.API_V1_STR}/auth/register",
        f"{settings.API_V1_STR}/auth/forgot-password",
        f"{settings.API_V1_STR}/auth/reset-password",
        f"{settings.API_V1_STR}/auth/resend-verification",
        f"{settings.API_V1_STR}/auth/refresh",
    )
    if path.startswith(auth_prefixes):
        max_req, window = _parse_rate_limit(settings.RATE_LIMIT_AUTH, default_limit=10)
        return "auth", max_req, window
    max_req, window = _parse_rate_limit(settings.RATE_LIMIT_GLOBAL, default_limit=100)
    return "global", max_req, window


async def rate_limit_middleware(request: Request, call_next):
    if not settings.RATE_LIMIT_ENABLED or request.url.path.startswith(f"{settings.API_V1_STR}/health"):
        return await call_next(request)

    client_ip = request.client.host if request.client and request.client.host else "unknown"
    scope, max_requests, window = _select_limit_for_path(request.url.path)
    key = f"rate_limit:{scope}:{client_ip}"

    allowed = True
    retry_after = window

    if redis_manager.client is not None:
        try:
            now_ms = time.time()
            member = f"{now_ms:.6f}:{uuid.uuid4().hex[:8]}"
            async with redis_manager.client.pipeline(transaction=True) as pipe:
                pipe.zremrangebyscore(key, 0, now_ms - window)
                pipe.zcard(key)
                pipe.zadd(key, {member: now_ms})
                pipe.expire(key, window)
                results = await pipe.execute()
            request_count = int(results[1])
            if request_count >= max_requests:
                allowed = False
        except Exception:
            allowed, retry_after = in_memory_rate_limiter.allow(key, max_requests, window)
    else:
        allowed, retry_after = in_memory_rate_limiter.allow(key, max_requests, window)

    if not allowed:
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please try again later.", "code": "RATE_LIMIT_EXCEEDED"},
            headers={"Retry-After": str(retry_after)},
        )

    return await call_next(request)
