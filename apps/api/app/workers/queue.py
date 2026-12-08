"""
ARQ / Redis Worker Infrastructure Readiness (Phase 1).

Provides worker configuration and standalone AsyncSession factory helpers so future
background jobs (LangGraph execution, document indexing, PDF exports, ML training)
execute outside request-scoped sessions.
"""
from typing import Any, Callable
import json
import uuid

from app.core.config import settings
from app.core.logger import logger
from app.core.redis import redis_manager
from app.db.session import AsyncSessionLocal


class WorkerSettings:
    """Configuration contract for future ARQ worker process."""

    redis_url: str = settings.REDIS_URL
    max_jobs: int = 10
    job_timeout_seconds: int = 300
    session_factory: Callable = AsyncSessionLocal


async def enqueue_job(job_name: str, payload: dict[str, Any]) -> str:
    """
    Queue a background job payload into Redis when connected, returning a job ID.
    Jobs execute with fresh `AsyncSessionLocal()` sessions rather than request sessions.
    """
    job_id = str(uuid.uuid4())
    envelope = json.dumps({"job_id": job_id, "job_name": job_name, "payload": payload})
    if redis_manager.client is not None:
        await redis_manager.client.rpush("pf:worker:queue", envelope)
        logger.info("Enqueued background job %s (id=%s).", job_name, job_id)
    else:
        logger.warning("Redis unavailable; job %s (id=%s) not queued.", job_name, job_id)
    return job_id
