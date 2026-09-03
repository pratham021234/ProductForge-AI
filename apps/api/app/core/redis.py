import redis.asyncio as redis
from typing import Optional
from app.core.config import settings
from app.core.logger import logger

class RedisManager:
    def __init__(self):
        self.client: Optional[redis.Redis] = None

    async def connect(self):
        if not self.client:
            self.client = redis.from_url(settings.REDIS_URL, encoding="utf8", decode_responses=True)
            try:
                await self.client.ping()
                logger.info("Connected to Redis successfully.")
            except Exception as e:
                logger.error(f"Failed to connect to Redis: {e}")
                raise

    async def close(self):
        if self.client:
            await self.client.close()
            logger.info("Closed Redis connection.")

redis_manager = RedisManager()
