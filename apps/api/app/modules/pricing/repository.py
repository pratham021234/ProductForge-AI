from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.base import CRUDBase
from app.modules.pricing.models import CompetitorPricing, PricingAnalysis, PricingSnapshot

class CRUDCompetitorPricing(CRUDBase[CompetitorPricing]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> List[CompetitorPricing]:
        result = await db.execute(
            select(CompetitorPricing)
            .filter(CompetitorPricing.project_id == project_id)
        )
        return list(result.scalars().all())

    async def delete_by_project(self, db: AsyncSession, project_id: UUID) -> None:
        await db.execute(
            delete(CompetitorPricing)
            .filter(CompetitorPricing.project_id == project_id)
        )
        await db.commit()

class CRUDPricingAnalysis(CRUDBase[PricingAnalysis]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> Optional[PricingAnalysis]:
        result = await db.execute(
            select(PricingAnalysis)
            .filter(PricingAnalysis.project_id == project_id)
        )
        return result.scalars().first()

class CRUDPricingSnapshot(CRUDBase[PricingSnapshot]):
    async def get_by_competitor(self, db: AsyncSession, competitor_id: UUID) -> List[PricingSnapshot]:
        result = await db.execute(
            select(PricingSnapshot)
            .filter(PricingSnapshot.competitor_id == competitor_id)
            .order_by(PricingSnapshot.snapshot_date.desc())
        )
        return list(result.scalars().all())

competitor_pricing_repo = CRUDCompetitorPricing(CompetitorPricing)
pricing_analysis_repo = CRUDPricingAnalysis(PricingAnalysis)
pricing_snapshot_repo = CRUDPricingSnapshot(PricingSnapshot)
