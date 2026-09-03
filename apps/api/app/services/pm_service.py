import uuid
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.pm_repository import PMRepository
from app.schemas.pm import MVPPlanResponse, FeatureWithPrioritySchema, ProductStrategySchema, RecommendationSchema

class PMService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = PMRepository(db)

    async def get_mvp_plan(self, project_id: uuid.UUID) -> Optional[MVPPlanResponse]:
        """Fetch MVP Plan from DB."""
        plan = await self.repo.get_mvp_plan_by_project(project_id)
        if not plan:
            raise HTTPException(status_code=404, detail="PM Plan not found for this project.")
        
        # Pydantic v2 from_attributes correctly translates the complex SQLAlchemy joins
        return MVPPlanResponse.model_validate(plan)

    async def save_agent_results(
        self, 
        project_id: uuid.UUID, 
        strategy: Dict[str, Any], 
        recommendations: list[Dict[str, Any]], 
        features: list[Dict[str, Any]]
    ):
        """Save the agent's generated results into the database."""
        s = ProductStrategySchema(**strategy)
        r = [RecommendationSchema(**rec) for rec in recommendations]
        f = [FeatureWithPrioritySchema(**feat) for feat in features]

        await self.repo.save_pm_analysis(
            project_id=project_id,
            strategy=s,
            recommendations=r,
            features=f
        )
