import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.roadmap_architect import RoadmapResult

class RoadmapRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_project(self, project_id: uuid.UUID) -> Optional[RoadmapResult]:
        stmt = select(RoadmapResult).where(RoadmapResult.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def save(self, project_id: uuid.UUID, generated_content: dict) -> RoadmapResult:
        # Delete existing to replace entirely
        await self.db.execute(delete(RoadmapResult).where(RoadmapResult.project_id == project_id))
        
        roadmap_result = RoadmapResult(
            project_id=project_id,
            generated_content=generated_content
        )
        self.db.add(roadmap_result)
        await self.db.commit()
        await self.db.refresh(roadmap_result)
        return roadmap_result
