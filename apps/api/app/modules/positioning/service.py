import logging
import uuid
import time
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.project import project_repo
from app.repositories.competitor import competitor_repo, competitor_analysis_repo
from app.modules.positioning.models import (
    PositioningReport, CompetitiveAdvantage, Differentiator, MarketPosition, CompetitiveMoat
)
from app.modules.positioning.repository import positioning_repo
from app.modules.positioning.agent import PositioningAgent

logger = logging.getLogger(__name__)

class PositioningService:
    def __init__(self):
        self.agent = PositioningAgent()

    async def generate_positioning(self, db: AsyncSession, project_id: uuid.UUID, user_id: uuid.UUID) -> PositioningReport:
        start_time = time.time()
        
        project = await project_repo.get(db, id=project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Gather Intelligence Context
        analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
        competitors_summary = "No competitors found."
        market_gaps = "No market gaps identified yet."

        if analysis:
            comps = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
            if comps:
                competitors_summary = ", ".join([f"{c.name} ({c.category})" for c in comps])
            
            # Optionally fetch real market gaps here if available, hardcoded fallback string for context
            market_gaps = "Consider analyzing existing competitors to find gaps."

        try:
            ai_result = await self.agent.generate_positioning(
                project_idea=project.description or project.name,
                competitors_summary=competitors_summary,
                market_gaps=market_gaps
            )
        except Exception as e:
            logger.error(f"Failed to generate Positioning for project {project_id}: {str(e)}")
            raise HTTPException(status_code=502, detail="AI Positioning generation failed")

        # Delete existing report if any
        existing_report = await positioning_repo.get_by_project(db, project_id)
        if existing_report:
            await positioning_repo.remove(db, id=existing_report.id)

        # Create new report
        report = await positioning_repo.create(db, obj_in={
            "project_id": project_id,
            "generated_by": user_id,
            "positioning_statement": ai_result.positioning_statement,
            "unique_value_proposition": ai_result.unique_value_proposition,
            "executive_summary": ai_result.executive_summary,
            "strategic_recommendations": ai_result.strategic_recommendations
        })

        for adv in ai_result.advantages:
            db.add(CompetitiveAdvantage(
                positioning_report_id=report.id,
                title=adv.title,
                description=adv.description,
                score=adv.score
            ))

        for diff in ai_result.differentiators:
            db.add(Differentiator(
                positioning_report_id=report.id,
                title=diff.title,
                description=diff.description,
                importance_score=diff.importance_score
            ))

        for pos in ai_result.market_positions:
            db.add(MarketPosition(
                positioning_report_id=report.id,
                position_category=pos.position_category,
                description=pos.description,
                confidence_score=pos.confidence_score
            ))

        for moat in ai_result.moats:
            db.add(CompetitiveMoat(
                positioning_report_id=report.id,
                moat_type=moat.moat_type,
                description=moat.description,
                strength_score=moat.strength_score
            ))

        await db.commit()
        await db.refresh(report)

        duration = time.time() - start_time
        logger.info(f"positioning_generated: project_id={project_id} user_id={user_id} duration={duration:.2f}s")

        return report

    async def get_positioning(self, db: AsyncSession, project_id: uuid.UUID) -> Optional[PositioningReport]:
        report = await positioning_repo.get_by_project(db, project_id)
        if report:
            logger.info(f"positioning_viewed: project_id={project_id}")
        return report

positioning_service = PositioningService()
