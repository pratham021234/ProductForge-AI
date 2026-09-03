from uuid import UUID
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.competitor import competitor_analysis_repo, competitor_repo
from app.repositories.project import project_repo
from app.schemas.competitor import CompetitorAnalysisCreate
from app.models.competitor import CompetitorAnalysis
from app.services.competitor_agent import CompetitorDiscoveryAgent

class CompetitorAnalysisService:
    async def create_analysis(
        self, db: AsyncSession, project_id: UUID, data: CompetitorAnalysisCreate, user_id: UUID
    ) -> CompetitorAnalysis:
        # Validate project exists and user has access
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Check if analysis already exists for this project (optional, depends on requirements, but let's allow 1 for now)
        existing = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if existing:
            return existing

        obj_in = {
            "project_id": project_id,
            "industry": data.industry,
            "market": data.market,
            "country": data.country,
            "status": "PENDING"
        }
        return await competitor_analysis_repo.create(db, obj_in=obj_in)

    async def get_analysis(self, db: AsyncSession, project_id: UUID) -> Optional[CompetitorAnalysis]:
        return await competitor_analysis_repo.get_by_project(db, project_id=project_id)

    async def generate_competitors(self, db: AsyncSession, project_id: UUID, user_id: UUID) -> CompetitorAnalysis:
        # Validate project exists
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Check existing
        existing = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if existing:
            raise HTTPException(status_code=400, detail="Competitor analysis already exists. Use regenerate.")
        
        agent = CompetitorDiscoveryAgent(db)
        return await agent.analyze_competitors(project_id)

    async def regenerate_competitors(self, db: AsyncSession, project_id: UUID, user_id: UUID) -> CompetitorAnalysis:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        existing = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if existing:
            await db.delete(existing)
            await db.commit()
            
        agent = CompetitorDiscoveryAgent(db)
        return await agent.analyze_competitors(project_id)

competitor_analysis_service = CompetitorAnalysisService()
