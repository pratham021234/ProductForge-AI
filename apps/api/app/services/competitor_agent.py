from typing import Dict, Any
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.project import Project
from app.models.competitor import CompetitorAnalysis, Competitor
from app.services.gemini_provider import GeminiValidationProvider

class CompetitorDiscoveryAgent:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.provider = GeminiValidationProvider()

    async def _check_project_exists(self, project_id: UUID) -> Project:
        stmt = select(Project).filter(Project.id == project_id, Project.deleted_at.is_(None))
        result = await self.db.execute(stmt)
        project = result.scalar_one_or_none()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    def _validate_response(self, data: dict):
        if not isinstance(data.get("competitors"), list):
            raise ValueError("Missing or invalid competitors list")
        for comp in data["competitors"]:
            if not comp.get("name"):
                raise ValueError("Competitor missing name")

    async def analyze_competitors(self, project_id: UUID) -> CompetitorAnalysis:
        project = await self._check_project_exists(project_id)
        
        # 1. Fetch idea data
        idea_data = {
            "idea_title": project.name,
            "problem_description": project.description or "A new startup idea",
            "target_users": "General users" # In a real app, we'd fetch this from IdeaValidation if present
        }

        # 2. Call Gemini
        try:
            ai_response = await self.provider.analyze_competitors(idea_data)
            self._validate_response(ai_response)
        except ValueError as e:
            raise HTTPException(status_code=500, detail=f"AI returned invalid structure: {str(e)}")
        except Exception as e:
            raise HTTPException(status_code=502, detail="Failed to communicate with AI provider")

        # 3. Store in CompetitorAnalysis
        analysis = CompetitorAnalysis(
            project_id=project_id,
            status="COMPLETED",
            industry=ai_response.get("industry"),
            market=ai_response.get("market"),
            customer_segment=ai_response.get("customer_segment"),
        )
        
        self.db.add(analysis)
        await self.db.flush() # Flush to get analysis.id

        # 4. Store Competitors
        for comp_data in ai_response["competitors"]:
            competitor = Competitor(
                analysis_id=analysis.id,
                name=comp_data["name"],
                website=comp_data.get("website"),
                category=comp_data.get("category"),
                description=comp_data.get("description"),
                competitor_type=comp_data.get("competitor_type")
            )
            self.db.add(competitor)
        
        await self.db.commit()
        await self.db.refresh(analysis)
        
        return analysis
