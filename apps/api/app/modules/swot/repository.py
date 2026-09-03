from typing import Optional, List
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import CRUDBase
from app.modules.swot.models import SWOTAnalysis, SWOTItem

class CRUDSWOTAnalysis(CRUDBase[SWOTAnalysis]):
    async def get_by_project_and_competitor(
        self, db: AsyncSession, project_id: UUID, competitor_id: UUID
    ) -> Optional[SWOTAnalysis]:
        result = await db.execute(
            select(SWOTAnalysis)
            .options(selectinload(SWOTAnalysis.items))
            .filter(
                SWOTAnalysis.project_id == project_id,
                SWOTAnalysis.competitor_id == competitor_id
            )
        )
        return result.scalars().first()

    async def get_all_by_project(
        self, db: AsyncSession, project_id: UUID
    ) -> List[SWOTAnalysis]:
        result = await db.execute(
            select(SWOTAnalysis)
            .options(selectinload(SWOTAnalysis.items))
            .filter(SWOTAnalysis.project_id == project_id)
        )
        return list(result.scalars().all())

class CRUDSWOTItem(CRUDBase[SWOTItem]):
    pass

swot_analysis_repo = CRUDSWOTAnalysis(SWOTAnalysis)
swot_item_repo = CRUDSWOTItem(SWOTItem)
