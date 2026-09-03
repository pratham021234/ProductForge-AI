import uuid
from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import delete

from app.models.pm import (
    MVPPlan, FeatureCandidate, FeaturePriority, RICEScore, ICEScore,
    MoSCoWScore, ProductStrategy, Recommendation
)
from app.schemas.pm import (
    FeatureWithPrioritySchema, ProductStrategySchema, RecommendationSchema
)

class PMRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_mvp_plan_by_project(self, project_id: uuid.UUID) -> Optional[MVPPlan]:
        stmt = (
            select(MVPPlan)
            .where(MVPPlan.project_id == project_id)
            .options(
                selectinload(MVPPlan.product_strategy),
                selectinload(MVPPlan.recommendations),
                selectinload(MVPPlan.feature_candidates).selectinload(FeatureCandidate.priority).selectinload(FeaturePriority.rice_score),
                selectinload(MVPPlan.feature_candidates).selectinload(FeatureCandidate.priority).selectinload(FeaturePriority.ice_score),
                selectinload(MVPPlan.feature_candidates).selectinload(FeatureCandidate.priority).selectinload(FeaturePriority.moscow_score)
            )
        )
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def save_pm_analysis(
        self,
        project_id: uuid.UUID,
        strategy: ProductStrategySchema,
        recommendations: List[RecommendationSchema],
        features: List[FeatureWithPrioritySchema]
    ) -> MVPPlan:
        # Delete existing MVP plan to replace entirely
        await self.db.execute(delete(MVPPlan).where(MVPPlan.project_id == project_id))
        
        # Create MVP Plan
        mvp_plan = MVPPlan(project_id=project_id)
        self.db.add(mvp_plan)
        await self.db.flush() # flush to get mvp_plan.id
        
        # Create Strategy
        db_strategy = ProductStrategy(
            mvp_plan_id=mvp_plan.id,
            vision=strategy.vision,
            positioning_statement=strategy.positioning_statement,
            target_audience=strategy.target_audience,
            unique_value_proposition=strategy.unique_value_proposition,
            north_star_metric=strategy.north_star_metric,
            success_metrics=strategy.success_metrics,
            risks=strategy.risks
        )
        self.db.add(db_strategy)
        
        # Create Recommendations
        for r in recommendations:
            db_rec = Recommendation(
                mvp_plan_id=mvp_plan.id,
                title=r.title,
                description=r.description
            )
            self.db.add(db_rec)
            
        # Create Features & Priorities
        for f in features:
            db_feature = FeatureCandidate(
                mvp_plan_id=mvp_plan.id,
                name=f.name,
                description=f.description,
                business_value=f.business_value,
                user_value=f.user_value,
                implementation_complexity=f.implementation_complexity
            )
            self.db.add(db_feature)
            await self.db.flush() # get db_feature.id
            
            db_priority = FeaturePriority(
                feature_id=db_feature.id,
                mvp_scope_category=f.priority.mvp_scope_category,
                mvp_scope_reasoning=f.priority.mvp_scope_reasoning
            )
            self.db.add(db_priority)
            await self.db.flush() # get db_priority.id
            
            db_rice = RICEScore(
                priority_id=db_priority.id,
                reach=f.priority.rice_score.reach,
                impact=f.priority.rice_score.impact,
                confidence=f.priority.rice_score.confidence,
                effort=f.priority.rice_score.effort,
                total_score=f.priority.rice_score.total_score
            )
            self.db.add(db_rice)
            
            db_ice = ICEScore(
                priority_id=db_priority.id,
                impact=f.priority.ice_score.impact,
                confidence=f.priority.ice_score.confidence,
                ease=f.priority.ice_score.ease,
                total_score=f.priority.ice_score.total_score
            )
            self.db.add(db_ice)
            
            db_moscow = MoSCoWScore(
                priority_id=db_priority.id,
                category=f.priority.moscow_score.category,
                reasoning=f.priority.moscow_score.reasoning
            )
            self.db.add(db_moscow)
            
        await self.db.commit()
        return mvp_plan
