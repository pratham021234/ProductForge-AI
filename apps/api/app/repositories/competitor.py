from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import CRUDBase
from app.models.competitor import (
    Competitor, PricingAnalysis, FeatureMatrix, MarketGap
)

class CRUDCompetitor(CRUDBase[Competitor]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> List[Competitor]:
        result = await db.execute(
            select(Competitor).filter(Competitor.project_id == project_id)
        )
        return list(result.scalars().all())

    async def get_by_analysis(self, db: AsyncSession, analysis_id: UUID) -> List[Competitor]:
        return await self.get_by_project(db, analysis_id)

class CRUDCompetitorAnalysis:
    """Compatibility layer for callers expecting competitor_analysis_repo"""
    async def get_by_project(self, db: AsyncSession, project_id: UUID):
        result = await db.execute(
            select(Competitor).filter(Competitor.project_id == project_id)
        )
        comps = list(result.scalars().all())
        if not comps:
            return None
        class AnalysisProxy:
            def __init__(self, pid, comps_list):
                self.id = pid
                self.project_id = pid
                self.competitors = comps_list
        return AnalysisProxy(project_id, comps)

class CRUDPricingAnalysis(CRUDBase[PricingAnalysis]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> Optional[PricingAnalysis]:
        result = await db.execute(
            select(PricingAnalysis).filter(PricingAnalysis.project_id == project_id)
        )
        return result.scalars().first()

class CRUDFeatureMatrix(CRUDBase[FeatureMatrix]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> List[FeatureMatrix]:
        result = await db.execute(
            select(FeatureMatrix).filter(FeatureMatrix.project_id == project_id)
        )
        return list(result.scalars().all())

class CRUDMarketGap(CRUDBase[MarketGap]):
    async def get_by_project(self, db: AsyncSession, project_id: UUID) -> List[MarketGap]:
        result = await db.execute(
            select(MarketGap).filter(MarketGap.project_id == project_id)
        )
        return list(result.scalars().all())

competitor_repo = CRUDCompetitor(Competitor)
competitor_analysis_repo = CRUDCompetitorAnalysis()
pricing_analysis_repo = CRUDPricingAnalysis(PricingAnalysis)
feature_matrix_repo = CRUDFeatureMatrix(FeatureMatrix)
market_gap_repo = CRUDMarketGap(MarketGap)
