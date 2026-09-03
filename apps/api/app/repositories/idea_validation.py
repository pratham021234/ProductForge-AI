from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.idea_validation import IdeaValidation

class IdeaValidationRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, obj_in: dict) -> IdeaValidation:
        db_obj = IdeaValidation(**obj_in)
        self.session.add(db_obj)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj

    async def get_by_id(self, id: UUID) -> Optional[IdeaValidation]:
        stmt = select(IdeaValidation).filter(IdeaValidation.id == id)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_project(self, project_id: UUID) -> Optional[IdeaValidation]:
        stmt = select(IdeaValidation).filter(IdeaValidation.project_id == project_id)
        result = await self.session.execute(stmt)
        # Assuming one active validation report per project
        return result.scalar_one_or_none()

    async def update(self, id: UUID, obj_in: dict) -> Optional[IdeaValidation]:
        db_obj = await self.get_by_id(id)
        if not db_obj: return None
        for field, value in obj_in.items():
            setattr(db_obj, field, value)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj

    async def delete(self, id: UUID) -> bool:
        db_obj = await self.get_by_id(id)
        if not db_obj: return False
        await self.session.delete(db_obj)
        await self.session.commit()
        return True
