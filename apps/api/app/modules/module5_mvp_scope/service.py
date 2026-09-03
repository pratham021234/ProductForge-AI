import uuid
import logging
from typing import Optional, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.module5_mvp_scope.schemas import Module5MVPScopeResponse
from app.modules.module5_mvp_scope.repository import module5_mvp_scope_repository
from app.modules.module5_mvp_scope.agent import module5_mvp_scope_agent
from app.modules.module5_prioritization.repository import module5_prioritization_repository
from app.services.project import project_service

logger = logging.getLogger(__name__)

class Module5MVPScopeService:
    def get_latest_scope(self, db: Session, project_id: uuid.UUID) -> Optional[Module5MVPScopeResponse]:
        scope = module5_mvp_scope_repository.get_latest_by_project(db, project_id)
        if not scope:
            return None
        return Module5MVPScopeResponse.model_validate(scope)

    async def generate_scope(self, db: Session, project_id: uuid.UUID) -> dict:
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found.")

        # Get prioritized features
        priorities = module5_prioritization_repository.get_by_project(db, project_id)
        if not priorities:
            raise HTTPException(status_code=400, detail="No feature priorities found for this project. Please run Prioritization first.")

        # Mocking project context for AI
        context_data = {
            "project_name": project.name,
            "project_description": project.description,
            "target_market": "Mid-market B2B",
            "time_to_market_constraint": "3 months"
        }

        priorities_payload = []
        for p in priorities:
            priorities_payload.append({
                "feature": p.feature.name if p.feature else "Unknown",
                "moscow_category": p.moscow_category,
                "rice_score": p.rice_score,
                "ice_score": p.ice_score,
                "priority_rank": p.priority_rank
            })

        try:
            # 1. Call Agent
            ai_output = await module5_mvp_scope_agent.generate_scope(context_data, priorities_payload)
            
            # 2. Clear existing
            module5_mvp_scope_repository.clear_project_scopes(db, project_id)
            
            # 3. Save new scope
            scope = module5_mvp_scope_repository.create_scope_from_agent(db, project_id, ai_output)
            
            return {
                "success": True,
                "scope_id": str(scope.id),
                "build_now_count": len(ai_output.build_now),
                "build_later_count": len(ai_output.build_later),
                "avoid_count": len(ai_output.avoid)
            }
        except Exception as e:
            logger.error(f"MVP Scope generation failed: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    def export_scope(self, db: Session, project_id: uuid.UUID, format_type: str = "json") -> Any:
        scope = self.get_latest_scope(db, project_id)
        if not scope:
            raise HTTPException(status_code=404, detail="No scope found.")

        if format_type == "json":
            return scope.model_dump()
            
        elif format_type == "markdown":
            md = f"# MVP Scope Document\n\n"
            md += f"**Executive Summary:** {scope.summary}\n\n"
            
            build_now = [i for i in scope.items if i.category == "BUILD_NOW"]
            build_later = [i for i in scope.items if i.category == "BUILD_LATER"]
            avoid = [i for i in scope.items if i.category == "AVOID"]

            md += f"## Build Now (MVP Launch)\n"
            for i in build_now:
                md += f"- **{i.feature_name}** (Score: {i.priority_score})\n  *{i.reasoning}*\n"
                
            md += f"\n## Build Later (V2+)\n"
            for i in build_later:
                md += f"- **{i.feature_name}** (Score: {i.priority_score})\n  *{i.reasoning}*\n"
                
            md += f"\n## Avoid For MVP\n"
            for i in avoid:
                md += f"- **{i.feature_name}** (Score: {i.priority_score})\n  *{i.reasoning}*\n"

            return md

module5_mvp_scope_service = Module5MVPScopeService()
