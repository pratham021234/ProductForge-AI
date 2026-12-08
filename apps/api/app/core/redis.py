import redis.asyncio as redis
from typing import Optional
from app.core.config import settings
from app.core.logger import logger


class RedisManager:
    def __init__(self):
        self.client: Optional[redis.Redis] = None
        self.connected: bool = False

    async def connect(self, raise_on_error: bool = False) -> bool:
        if self.client is None:
            self.client = redis.from_url(
                settings.REDIS_URL,
                encoding="utf8",
                decode_responses=True,
                socket_connect_timeout=2,
                socket_timeout=2,
            )
        try:
            await self.client.ping()
            self.connected = True
            logger.info("Connected to Redis successfully.")
            return True
        except Exception as e:
            self.connected = False
            logger.warning(f"Redis unavailable during startup/connect: {e}")
            await self.close()
            if raise_on_error:
                raise
            return False

    async def ping(self) -> bool:
        if not self.client:
            return False
        try:
            await self.client.ping()
            self.connected = True
            return True
        except Exception:
            self.connected = False
            return False

    async def close(self):
        if self.client:
            try:
                await self.client.aclose()
            except AttributeError:
                await self.client.close()
            except Exception as e:
                logger.warning(f"Error closing Redis connection: {e}")
            finally:
                self.client = None
                self.connected = False
                logger.info("Closed Redis connection.")


redis_manager = RedisManager()
