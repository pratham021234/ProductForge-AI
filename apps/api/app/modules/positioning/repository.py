from typing import Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import CRUDBase
from app.modules.positioning.models import (
    PositioningReport,
    CompetitiveAdvantage,
    Differentiator,
    MarketPosition,
    CompetitiveMoat
)

class CRUDPositioningReport(CRUDBase[PositioningReport]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> Optional[PositioningReport]:
        result = await db.execute(
            select(PositioningReport)
            .options(
                selectinload(PositioningReport.advantages),
                selectinload(PositioningReport.differentiators),
                selectinload(PositioningReport.market_positions),
                selectinload(PositioningReport.moats),
            )
            .filter(PositioningReport.project_id == project_id)
        )
        return result.scalars().first()

positioning_repo = CRUDPositioningReport(PositioningReport)
