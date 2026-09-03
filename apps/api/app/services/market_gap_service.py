import logging
import uuid
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo, competitor_analysis_repo, market_gap_repo
from app.models.competitor import MarketGap
from app.services.market_gap_agent import MarketGapAgent

logger = logging.getLogger(__name__)

class MarketGapService:
    def __init__(self):
        self.agent = MarketGapAgent()

    async def generate_market_gaps(self, db: AsyncSession, project_id: uuid.UUID) -> List[MarketGap]:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            raise HTTPException(status_code=404, detail="No competitors analyzed for this project")

        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        if not competitors:
            raise HTTPException(status_code=400, detail="Competitor list is empty. Add competitors first.")

        competitors_data = []
        for comp in competitors:
            competitors_data.append({
                "name": comp.name,
                "description": comp.description,
                "category": comp.category,
                "target_market": comp.target_market
            })

        try:
            ai_result = await self.agent.generate_gaps(project.description or project.name, competitors_data)
        except Exception:
            raise HTTPException(status_code=502, detail="AI market gap generation failed")

        # Delete existing gaps for this analysis
        for gap in analysis.market_gaps:
            await db.delete(gap)
            
        await db.flush()

        gaps_list = []
        for g_data in ai_result.get("gaps", []):
            gap = MarketGap(
                analysis_id=analysis.id,
                gap_type=g_data.get("gap_type", "Opportunity Segments"),
                title=g_data.get("title", "Strategic Gap"),
                description=g_data.get("description", ""),
                opportunity_score=g_data.get("opportunity_score")
            )
            db.add(gap)
            gaps_list.append(gap)
            
        await db.commit()
        return gaps_list

    async def get_market_gaps(self, db: AsyncSession, project_id: uuid.UUID) -> List[MarketGap]:
        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            return []
        
        return list(analysis.market_gaps)

market_gap_service = MarketGapService()
