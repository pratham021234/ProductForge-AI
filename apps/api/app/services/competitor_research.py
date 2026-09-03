import logging
from uuid import UUID
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.competitor import competitor_repo, competitor_analysis_repo
from app.repositories.project import project_repo
from app.models.competitor import Competitor
from app.services.competitor_research_agent import CompetitorResearchAgent

logger = logging.getLogger(__name__)

class CompetitorResearchService:
    def __init__(self):
        self.agent = CompetitorResearchAgent()

    async def _research_single_competitor(self, db: AsyncSession, competitor: Competitor, industry: str) -> Competitor:
        try:
            logger.info(f"Research Started for competitor: {competitor.name}")
            research_data = await self.agent.research_competitor(
                competitor_name=competitor.name, 
                industry=industry or "Software"
            )
            # Store research
            updated_competitor = await competitor_repo.store_research(db, competitor.id, research_data)
            logger.info(f"Research Completed for competitor: {competitor.name}")
            return updated_competitor
        except Exception as e:
            logger.error(f"Research Failed for competitor {competitor.name}: {str(e)}")
            raise HTTPException(status_code=502, detail=f"Failed to generate research for {competitor.name}")

    async def research_all_competitors(self, db: AsyncSession, project_id: UUID) -> List[Competitor]:
        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            raise HTTPException(status_code=404, detail="Competitor analysis not found. Discover competitors first.")
        
        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        if not competitors:
            return []

        industry = analysis.industry or "Software"
        results = []
        for comp in competitors:
            res = await self._research_single_competitor(db, comp, industry)
            results.append(res)
            
        return results

    async def refresh_competitor_research(self, db: AsyncSession, competitor_id: UUID) -> Competitor:
        competitor = await competitor_repo.get_with_research(db, id=competitor_id)
        if not competitor:
            raise HTTPException(status_code=404, detail="Competitor not found")

        analysis = await competitor_analysis_repo.get(db, id=competitor.analysis_id)
        industry = analysis.industry if analysis else "Software"

        return await self._research_single_competitor(db, competitor, industry)

competitor_research_service = CompetitorResearchService()
