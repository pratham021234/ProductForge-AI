from typing import Dict, Any
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.idea_validation import IdeaValidation, ValidationReport
from app.repositories.idea_validation import IdeaValidationRepository
from app.services.gemini_provider import GeminiValidationProvider
from app.models.project import Project

class ValidationAgent:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = IdeaValidationRepository(db)
        self.provider = GeminiValidationProvider()

    async def _check_project_exists(self, project_id: UUID):
        stmt = select(Project).filter(Project.id == project_id, Project.deleted_at.is_(None))
        result = await self.db.execute(stmt)
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Project not found")

    def _validate_scores(self, scores: dict):
        required_keys = [
            "pain_score", "market_score", "competition_score", 
            "risk_score", "opportunity_score", "overall_validation_score"
        ]
        for key in required_keys:
            val = scores.get(key)
            if val is None or not isinstance(val, (int, float)):
                raise ValueError(f"Missing or invalid score for {key}")
            if val < 0.0 or val > 10.0:
                raise ValueError(f"Score {key} out of bounds: {val}")
        
        if not scores.get("summary"):
            raise ValueError("Missing summary")

    async def analyze_validation(self, project_id: UUID) -> ValidationReport:
        await self._check_project_exists(project_id)
        
        # 1. Fetch idea data
        validations = await self.repo.get_by_project(project_id)
        if not validations:
            raise HTTPException(status_code=404, detail="No idea validation found to analyze")
        validation = validations[0] # Assuming one active validation per project

        idea_data = {
            "idea_title": validation.idea_title,
            "industry": validation.industry,
            "country": validation.country,
            "customer_segment": validation.customer_segment,
            "problem_description": validation.problem_description,
            "target_users": validation.target_users
        }

        # 2. Call Gemini
        try:
            raw_scores = await self.provider.analyze_idea(idea_data)
            self._validate_scores(raw_scores)
        except ValueError as e:
            raise HTTPException(status_code=500, detail=f"AI returned invalid structure: {str(e)}")
        except Exception as e:
            raise HTTPException(status_code=502, detail="Failed to communicate with AI provider")

        # 3. Store in ValidationReport
        report = ValidationReport(
            validation_id=validation.id,
            report_content=raw_scores.get("summary", ""),
            pain_score=float(raw_scores["pain_score"]),
            market_score=float(raw_scores["market_score"]),
            competition_score=float(raw_scores["competition_score"]),
            risk_score=float(raw_scores["risk_score"]),
            opportunity_score=float(raw_scores["opportunity_score"]),
            overall_validation_score=float(raw_scores["overall_validation_score"]),
            summary=raw_scores["summary"]
        )
        
        self.db.add(report)
        
        # Mark validation as completed
        validation.status = "completed"
        
        await self.db.commit()
        await self.db.refresh(report)
        
        return report
