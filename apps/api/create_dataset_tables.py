import asyncio
import sys
import os

# Add apps/api to path
sys.path.insert(0, os.path.abspath("."))

from sqlalchemy.ext.asyncio import create_async_engine
from app.core.config import settings
from app.db.base_class import Base
from app.ml.models import DatasetUpload, ProcessedDataset, DatasetValidationLog

async def create_tables():
    engine = create_async_engine(settings.DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await engine.dispose()
    print("Dataset Tables created successfully.")

if __name__ == "__main__":
    asyncio.run(create_tables())
