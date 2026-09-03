import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.competitor import Competitor, PricingAnalysis, FeatureMatrix, MarketGap
from app.schemas.competitor import CompetitorBase, PricingAnalysisBase, FeatureMatrixBase, MarketGapBase

class CompetitorRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_competitors_by_project(self, project_id: uuid.UUID) -> List[Competitor]:
        stmt = select(Competitor).where(Competitor.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_pricing_by_project(self, project_id: uuid.UUID) -> Optional[PricingAnalysis]:
        stmt = select(PricingAnalysis).where(PricingAnalysis.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def get_feature_matrices_by_project(self, project_id: uuid.UUID) -> List[FeatureMatrix]:
        stmt = select(FeatureMatrix).where(FeatureMatrix.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def get_market_gaps_by_project(self, project_id: uuid.UUID) -> List[MarketGap]:
        stmt = select(MarketGap).where(MarketGap.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().all()

    async def save_competitor_analysis(
        self,
        project_id: uuid.UUID,
        competitors: List[CompetitorBase],
        pricing: PricingAnalysisBase,
        feature_matrices: List[FeatureMatrixBase],
        market_gaps: List[MarketGapBase]
    ):
        # 1. Delete existing (clean slate)
        await self.db.execute(delete(Competitor).where(Competitor.project_id == project_id))
        await self.db.execute(delete(PricingAnalysis).where(PricingAnalysis.project_id == project_id))
        await self.db.execute(delete(FeatureMatrix).where(FeatureMatrix.project_id == project_id))
        await self.db.execute(delete(MarketGap).where(MarketGap.project_id == project_id))

        # 2. Insert new
        for comp in competitors:
            db_comp = Competitor(
                project_id=project_id,
                name=comp.name,
                description=comp.description,
                website=comp.website,
                category=comp.category
            )
            self.db.add(db_comp)

        db_pricing = PricingAnalysis(
            project_id=project_id,
            average_price=pricing.average_price,
            lowest_price=pricing.lowest_price,
            highest_price=pricing.highest_price,
            pricing_model=pricing.pricing_model,
            pricing_summary=pricing.pricing_summary
        )
        self.db.add(db_pricing)

        for fm in feature_matrices:
            db_fm = FeatureMatrix(
                project_id=project_id,
                feature=fm.feature,
                competitor_support=fm.competitor_support
            )
            self.db.add(db_fm)

        for mg in market_gaps:
            db_mg = MarketGap(
                project_id=project_id,
                gap=mg.gap,
                impact=mg.impact,
                opportunity_score=mg.opportunity_score
            )
            self.db.add(db_mg)

        await self.db.commit()
