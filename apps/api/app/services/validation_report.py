from typing import List, Dict, Any, Optional
from uuid import UUID
from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.idea_validation import IdeaValidation, ValidationReport
from app.repositories.idea_validation import IdeaValidationRepository
from app.services.gemini_provider import GeminiValidationProvider
from app.models.project import Project
from app.utils.markdown_renderer import MarkdownRenderer

class ValidationReportService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = IdeaValidationRepository(db)
        self.provider = GeminiValidationProvider()

    async def _check_project_exists(self, project_id: UUID):
        stmt = select(Project).filter(Project.id == project_id, Project.deleted_at.is_(None))
        result = await self.db.execute(stmt)
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Project not found")

    async def _get_idea_validation(self, project_id: UUID) -> IdeaValidation:
        validations = await self.repo.get_by_project(project_id)
        if not validations:
            raise HTTPException(status_code=404, detail="No idea validation found to analyze")
        return validations[0]

    async def get_latest_report(self, project_id: UUID) -> Optional[ValidationReport]:
        await self._check_project_exists(project_id)
        validation = await self._get_idea_validation(project_id)
        
        stmt = select(ValidationReport).filter(ValidationReport.validation_id == validation.id).order_by(ValidationReport.version.desc()).limit(1)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def list_reports(self, project_id: UUID) -> List[ValidationReport]:
        await self._check_project_exists(project_id)
        validation = await self._get_idea_validation(project_id)
        
        stmt = select(ValidationReport).filter(ValidationReport.validation_id == validation.id).order_by(ValidationReport.version.desc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def generate_report(self, project_id: UUID) -> ValidationReport:
        await self._check_project_exists(project_id)
        validation = await self._get_idea_validation(project_id)

        latest_report = await self.get_latest_report(project_id)
        next_version = (latest_report.version + 1) if latest_report else 1

        idea_data = {
            "idea_title": validation.idea_title,
            "industry": validation.industry,
            "country": validation.country,
            "customer_segment": validation.customer_segment,
            "problem_description": validation.problem_description,
            "target_users": validation.target_users
        }
        
        scores = {}
        if latest_report:
            scores = {
                "pain_score": latest_report.pain_score,
                "market_score": latest_report.market_score,
                "risk_score": latest_report.risk_score
            }
        else:
            # If no scores exist, run the phase 3 scoring first
            raw_scores = await self.provider.analyze_idea(idea_data)
            scores = {
                "pain_score": float(raw_scores.get("pain_score", 0)),
                "market_score": float(raw_scores.get("market_score", 0)),
                "risk_score": float(raw_scores.get("risk_score", 0)),
                "competition_score": float(raw_scores.get("competition_score", 0)),
                "opportunity_score": float(raw_scores.get("opportunity_score", 0)),
                "overall_validation_score": float(raw_scores.get("overall_validation_score", 0)),
                "summary": raw_scores.get("summary", "")
            }

        # Create pending report
        report = ValidationReport(
            validation_id=validation.id,
            report_content="Generating...",
            status="generating",
            version=next_version,
            **{k: v for k, v in scores.items() if k in ["pain_score", "market_score", "risk_score", "competition_score", "opportunity_score", "overall_validation_score", "summary"]}
        )
        self.db.add(report)
        await self.db.commit()
        await self.db.refresh(report)

        try:
            # Trigger full generation
            full_json = await self.provider.generate_full_report(idea_data, scores)
            
            # Render Markdown
            markdown_content = MarkdownRenderer.render_validation_report(full_json, scores)
            
            report.report_json = full_json
            report.report_content = markdown_content
            report.status = "completed"
            report.generated_at = datetime.now(timezone.utc)
            
            await self.db.commit()
            await self.db.refresh(report)
            return report
        except Exception as e:
            report.status = "failed"
            await self.db.commit()
            raise HTTPException(status_code=500, detail="Report generation failed")
