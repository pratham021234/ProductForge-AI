from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.ml.models import DatasetUpload, ProcessedDataset, DatasetValidationLog

class DatasetRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_upload(self, upload_data: dict) -> DatasetUpload:
        db_obj = DatasetUpload(**upload_data)
        self.session.add(db_obj)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj

    async def get_upload(self, upload_id: UUID) -> Optional[DatasetUpload]:
        stmt = (
            select(DatasetUpload)
            .options(
                selectinload(DatasetUpload.processed_datasets),
                selectinload(DatasetUpload.validation_logs)
            )
            .where(DatasetUpload.id == upload_id)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def list_uploads(self, organization_id: UUID, skip: int = 0, limit: int = 100) -> List[DatasetUpload]:
        stmt = (
            select(DatasetUpload)
            .where(DatasetUpload.organization_id == organization_id)
            .order_by(DatasetUpload.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def update_upload_status(self, upload_id: UUID, status: str, valid_rows: int = 0, invalid_rows: int = 0) -> None:
        upload = await self.get_upload(upload_id)
        if upload:
            upload.upload_status = status
            upload.valid_rows = valid_rows
            upload.invalid_rows = invalid_rows
            await self.session.commit()

    async def add_validation_logs(self, upload_id: UUID, logs: List[dict]) -> None:
        db_logs = [
            DatasetValidationLog(
                dataset_upload_id=upload_id,
                row_number=log["row_number"],
                field_name=log["field_name"],
                validation_error=log["validation_error"]
            )
            for log in logs
        ]
        self.session.add_all(db_logs)
        await self.session.commit()

    async def create_processed_dataset(self, data: dict) -> ProcessedDataset:
        db_obj = ProcessedDataset(**data)
        self.session.add(db_obj)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj

    async def delete_upload(self, upload_id: UUID) -> bool:
        upload = await self.get_upload(upload_id)
        if not upload:
            return False
        await self.session.delete(upload)
        await self.session.commit()
        return True
