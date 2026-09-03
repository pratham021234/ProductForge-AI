import asyncio
import sys
import os
import uuid
from fastapi import UploadFile

# Add apps/api to path
sys.path.insert(0, os.path.abspath("."))

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.ml.services.dataset_service import DatasetService

async def test_engine():
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    
    org_id = uuid.uuid4()
    
    async with async_session() as session:
        service = DatasetService(session)
        
        # Test Upload
        with open("mock_dataset.csv", "rb") as f:
            upload_file = UploadFile(filename="mock_dataset.csv", file=f, headers={"content-type": "text/csv"})
            print("Uploading dataset...")
            upload_res = await service.upload_dataset(org_id, upload_file)
            print("Upload Result:", upload_res)
            
            upload_id = uuid.UUID(upload_res["id"])
            
        # Test Process
        print("\nProcessing dataset...")
        process_res = await service.process_dataset(upload_id, {})
        print("Process Result:")
        import pprint
        pprint.pprint(process_res)
        
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_engine())
