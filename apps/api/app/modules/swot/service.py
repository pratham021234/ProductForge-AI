import logging
import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
import time

from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo
from app.modules.swot.models import SWOTAnalysis, SWOTItem
from app.modules.swot.repository import swot_analysis_repo
from app.modules.swot.agent import SWOTGeneratorAgent

logger = logging.getLogger(__name__)

class SWOTAnalysisService:
    def __init__(self):
        self.agent = SWOTGeneratorAgent()

    async def generate_swot_for_competitor(self, db: AsyncSession, project_id: uuid.UUID, competitor_id: uuid.UUID) -> SWOTAnalysis:
        start_time = time.time()
        
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        competitor = await competitor_repo.get(db, id=competitor_id)
        if not competitor:
            raise HTTPException(status_code=404, detail="Competitor not found")

        competitor_data = {
            "name": competitor.name,
            "description": competitor.description,
            "category": competitor.category,
            "target_market": competitor.target_market
        }

        try:
            ai_result = await self.agent.generate_swot(project.description or project.name, competitor_data)
        except Exception as e:
            logger.error(f"Failed to generate SWOT for competitor {competitor_id}: {str(e)}")
            raise HTTPException(status_code=502, detail="AI SWOT generation failed")

        # Delete existing SWOT analysis if any
        existing_analysis = await swot_analysis_repo.get_by_project_and_competitor(db, project_id, competitor_id)
        if existing_analysis:
            await swot_analysis_repo.remove(db, id=existing_analysis.id)

        # Create new analysis
        swot_analysis = await swot_analysis_repo.create(db, obj_in={
            "project_id": project_id,
            "competitor_id": competitor_id
        })

        items_to_add = []
        for cat_list in [ai_result.strengths, ai_result.weaknesses, ai_result.opportunities, ai_result.threats]:
            for item in cat_list:
                swot_item = SWOTItem(
                    swot_analysis_id=swot_analysis.id,
                    category=item.category,
                    title=item.title,
                    description=item.description,
                    confidence_score=item.confidence_score,
                    reasoning=item.reasoning
                )
                db.add(swot_item)
                items_to_add.append(swot_item)

        await db.commit()
        await db.refresh(swot_analysis)

        duration = time.time() - start_time
        logger.info(f"swot_generated: project_id={project_id} competitor_id={competitor_id} duration={duration:.2f}s")

        return swot_analysis

    async def get_swot(self, db: AsyncSession, project_id: uuid.UUID, competitor_id: uuid.UUID) -> Optional[SWOTAnalysis]:
        analysis = await swot_analysis_repo.get_by_project_and_competitor(db, project_id, competitor_id)
        if analysis:
            logger.info(f"swot_viewed: project_id={project_id} competitor_id={competitor_id}")
        return analysis

    async def generate_all_swots(self, db: AsyncSession, project_id: uuid.UUID) -> List[SWOTAnalysis]:
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # We need to find all competitors for this project
        # In this architecture, competitors are linked to CompetitorAnalysis, which is linked to Project
        from app.repositories.competitor import competitor_analysis_repo
        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        if not analysis:
            raise HTTPException(status_code=404, detail="No competitor analysis found for project")

        competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        
        results = []
        for comp in competitors:
            swot = await self.generate_swot_for_competitor(db, project_id, comp.id)
            results.append(swot)

        return results

    async def get_all_swots(self, db: AsyncSession, project_id: uuid.UUID) -> List[SWOTAnalysis]:
        return await swot_analysis_repo.get_all_by_project(db, project_id=project_id)

swot_service = SWOTAnalysisService()
