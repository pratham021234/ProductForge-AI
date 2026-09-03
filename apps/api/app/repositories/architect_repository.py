import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.roadmap_architect import ArchitectureResult

class ArchitectRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_project(self, project_id: uuid.UUID) -> Optional[ArchitectureResult]:
        stmt = select(ArchitectureResult).where(ArchitectureResult.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def save(self, project_id: uuid.UUID, generated_content: dict) -> ArchitectureResult:
        # Delete existing to replace entirely
        await self.db.execute(delete(ArchitectureResult).where(ArchitectureResult.project_id == project_id))
        
        architect_result = ArchitectureResult(
            project_id=project_id,
            generated_content=generated_content
        )
        self.db.add(architect_result)
        await self.db.commit()
        await self.db.refresh(architect_result)
        return architect_result
