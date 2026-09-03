import uuid
import logging
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.report import Report
from app.models.report_executive_analysis import ReportExecutiveAnalysis
from app.modules.reports.agents.executive_analyst import ExecutiveAnalysisAgent
from app.modules.reports.version_service import ReportVersionService
from app.core.database import SessionLocal  # Assume standard pattern or we create a new session if needed

logger = logging.getLogger(__name__)

class ExecutiveAnalysisService:
    @staticmethod
    async def get_analysis(db: AsyncSession, report_id: uuid.UUID) -> Optional[ReportExecutiveAnalysis]:
        stmt = select(ReportExecutiveAnalysis).where(ReportExecutiveAnalysis.report_id == report_id)
        result = await db.execute(stmt)
        return result.scalars().first()

    @staticmethod
    async def get_or_create_analysis_record(db: AsyncSession, report_id: uuid.UUID) -> ReportExecutiveAnalysis:
        analysis = await ExecutiveAnalysisService.get_analysis(db, report_id)
        if not analysis:
            analysis = ReportExecutiveAnalysis(
                report_id=report_id,
                generation_status="PENDING"
            )
            db.add(analysis)
            await db.commit()
            await db.refresh(analysis)
        else:
            analysis.generation_status = "PENDING"
            await db.commit()
            await db.refresh(analysis)
        return analysis

    @staticmethod
    async def generate_executive_analysis_background(report_id: uuid.UUID):
        # We need a new db session for background task
        async with SessionLocal() as db:
            try:
                # Get the report
                stmt = select(Report).where(Report.id == report_id)
                result = await db.execute(stmt)
                report = result.scalars().first()
                
                if not report:
                    logger.error(f"Report {report_id} not found for executive analysis.")
                    return

                # Get the analysis record
                analysis_stmt = select(ReportExecutiveAnalysis).where(ReportExecutiveAnalysis.report_id == report_id)
                result = await db.execute(analysis_stmt)
                analysis = result.scalars().first()
                
                if not analysis:
                    logger.error(f"Analysis record missing for report {report_id}")
                    return

                # Filter input data: removing internal/irrelevant fields
                sections = report.sections or {}
                # Avoid sending raw metadata or raw html if any
                clean_input = {
                    "completion_percentage": report.completion_percentage,
                    "sections": sections
                }

                # Run Agent
                agent = ExecutiveAnalysisAgent()
                llm_output = await agent.generate_analysis(clean_input)
                
                # Calculate Score
                overall_score = agent.calculate_overall_score(llm_output.score_breakdown.model_dump())

                # Update DB
                analysis.overall_score = overall_score
                analysis.decision = llm_output.decision
                analysis.confidence = llm_output.confidence
                analysis.executive_summary = llm_output.executive_summary
                analysis.score_breakdown = llm_output.score_breakdown.model_dump()
                analysis.opportunities = [o.model_dump() for o in llm_output.opportunities]
                analysis.risks = [r.model_dump() for r in llm_output.risks]
                analysis.strategic_recommendations = [r.model_dump() for r in llm_output.strategic_recommendations]
                analysis.product_positioning = llm_output.product_positioning.model_dump()
                analysis.why_product_could_win = llm_output.why_product_could_win
                analysis.why_product_could_fail = llm_output.why_product_could_fail
                analysis.recommended_next_steps = [s.model_dump() for s in llm_output.recommended_next_steps]
                analysis.generation_status = "COMPLETED"

                # Keep the report object linked with the latest analysis
                report.executive_analysis = analysis

                await db.commit()
                
                # Snapshot the new executive analysis state
                await ReportVersionService.create_version(
                    db=db,
                    report=report,
                    version_label="AI Executive Analysis Generation",
                    change_summary="Generated Executive Analysis & Strategic Recommendations",
                    user_id=None
                )
                
                logger.info(f"Executive Analysis completed successfully for report {report_id}")

            except Exception as e:
                logger.error(f"Failed to generate executive analysis for {report_id}: {str(e)}")
                # Need to update status to FAILED
                try:
                    analysis_stmt = select(ReportExecutiveAnalysis).where(ReportExecutiveAnalysis.report_id == report_id)
                    result = await db.execute(analysis_stmt)
                    analysis = result.scalars().first()
                    if analysis:
                        analysis.generation_status = "FAILED"
                        await db.commit()
                except Exception as inner_e:
                    logger.error(f"Failed to mark analysis as FAILED: {str(inner_e)}")
