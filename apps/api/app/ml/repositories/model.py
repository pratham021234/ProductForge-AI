from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.ml.models import MLModel
from app.ml.schemas.model import MLModelCreate, MLModelUpdate

class MLModelRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, model_in: MLModelCreate) -> MLModel:
        db_model = MLModel(**model_in.model_dump())
        self.session.add(db_model)
        await self.session.commit()
        await self.session.refresh(db_model)
        return db_model

    async def get(self, model_id: UUID) -> Optional[MLModel]:
        stmt = select(MLModel).where(MLModel.id == model_id)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_name_and_version(self, name: str, version: str) -> Optional[MLModel]:
        stmt = select(MLModel).where(MLModel.name == name, MLModel.version == version)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_multi(self, skip: int = 0, limit: int = 100) -> List[MLModel]:
        stmt = select(MLModel).offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def update(self, db_model: MLModel, model_in: MLModelUpdate) -> MLModel:
        update_data = model_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_model, field, value)
        await self.session.commit()
        await self.session.refresh(db_model)
        return db_model

    async def delete(self, db_model: MLModel) -> None:
        await self.session.delete(db_model)
        await self.session.commit()
