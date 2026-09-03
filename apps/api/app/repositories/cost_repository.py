import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete

from app.models.cost_estimations import CostEstimation

class CostRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_project(self, project_id: uuid.UUID) -> Optional[CostEstimation]:
        stmt = select(CostEstimation).where(CostEstimation.project_id == project_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def save(self, project_id: uuid.UUID, report_data: dict) -> CostEstimation:
        # Delete existing to replace entirely
        await self.db.execute(delete(CostEstimation).where(CostEstimation.project_id == project_id))
        
        cost_estimation = CostEstimation(
            project_id=project_id,
            timeline_months=report_data.get("timeline_months", 0),
            team_size=report_data.get("team_size", 0),
            budget=report_data.get("estimated_budget", 0.0),
            cloud_cost=report_data.get("cloud_cost_monthly", 0.0),
            maintenance_cost=report_data.get("maintenance_cost_monthly", 0.0),
            risk_buffer=report_data.get("risk_buffer_percentage", 0.0),
            report=report_data
        )
        self.db.add(cost_estimation)
        await self.db.commit()
        await self.db.refresh(cost_estimation)
        return cost_estimation
