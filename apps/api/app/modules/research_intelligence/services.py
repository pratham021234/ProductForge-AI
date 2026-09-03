import uuid
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
import logging

from app.modules.research_intelligence.models import ResearchInsight
from app.modules.research_intelligence.schemas import UnifiedDashboardResponse
from app.modules.research_intelligence.repositories import research_insight_repository
from app.modules.research_intelligence.agent import research_insight_agent
from app.modules.research_intelligence.export_service import research_export_service

from app.services.project import project_service
from app.modules.customer_research.repositories import customer_research_repository, icp_repository
from app.modules.jtbd.repositories import jtbd_repository
from app.modules.journey_mapping.repositories import journey_mapping_repository

logger = logging.getLogger(__name__)

class ResearchInsightService:
    def get_dashboard_data(self, db: Session, project_id: uuid.UUID) -> UnifiedDashboardResponse:
        # Aggregates data across modules
        insight = research_insight_repository.get_by_project(db, project_id)
        
        # ICP
        icp = icp_repository.get_latest_by_project(db, project_id)
        icp_data = None
        if icp:
            icp_data = {
                "industry": icp.industry,
                "customer_segment": icp.customer_segment,
                "company_size": icp.company_size,
                "revenue_range": icp.revenue_range,
                "geography": icp.geography,
                "budget_range": icp.monthly_budget,
                "technology_maturity": icp.technology_maturity,
                "digital_adoption_score": icp.digital_adoption_score,
                "buying_triggers": icp.buying_triggers,
                "objections": icp.objections
            }
        
        # Personas & Research
        research = customer_research_repository.get_by_project(db, project_id)
        personas_data = []
        if research and research.personas:
            for p in research.personas:
                personas_data.append({
                    "id": str(p.id),
                    "name": p.name,
                    "role": p.role,
                    "goals": p.goals or [],
                    "pain_points": p.pain_points or [],
                    "motivations": p.motivations or [],
                    "challenges": p.challenges or [],
                    "preferred_tools": p.preferred_tools or [],
                    "summary": p.summary
                })
                
        # JTBD
        jtbd = jtbd_repository.get_by_project(db, project_id)
        jtbd_data = []
        if jtbd:
            if jtbd.functional_jobs: jtbd_data.extend([{"type": "functional", "job": j} for j in jtbd.functional_jobs])
            if jtbd.emotional_jobs: jtbd_data.extend([{"type": "emotional", "job": j} for j in jtbd.emotional_jobs])
            if jtbd.social_jobs: jtbd_data.extend([{"type": "social", "job": j} for j in jtbd.social_jobs])
            
        # Fallback to manual JTBD from customer_research
        if not jtbd_data and research and research.jtbd:
            jtbd_data = [{"type": j.job_type, "statement": j.statement, "importance": j.importance} for j in research.jtbd]
            
        # Journey Mapping
        journey_map = journey_mapping_repository.get_by_project(db, project_id)
        journey_data = None
        if journey_map:
            stages = []
            for s in sorted(journey_map.stages, key=lambda x: x.position):
                stages.append({
                    "stage_name": s.stage_name,
                    "goals": s.goals,
                    "actions": s.actions,
                    "pain_points": s.pain_points,
                    "opportunities": s.opportunities,
                    "emotional_state": s.emotional_state,
                    "friction_score": s.friction_score
                })
            journey_data = {
                "title": journey_map.title,
                "summary": journey_map.summary,
                "stages": stages
            }

        return UnifiedDashboardResponse(
            insights=insight,
            icp=icp_data,
            personas=personas_data,
            jtbd=jtbd_data,
            journey=journey_data
        )

    async def generate_insights(self, db: Session, project_id: uuid.UUID) -> ResearchInsight:
        project = project_service.get_project(db, project_id)
        dashboard_data = self.get_dashboard_data(db, project_id)

        project_data = {
            "name": project.name,
            "description": project.description,
            "industry": project.industry,
            "country": project.country
        }
        
        insight_create = await research_insight_agent.generate_insights(
            project_data=project_data,
            icp_data=dashboard_data.icp or {},
            personas_data=dashboard_data.personas,
            jtbd_data=dashboard_data.jtbd,
            journey_data=dashboard_data.journey or {}
        )
        
        return research_insight_repository.create_or_update(db, project_id, insight_create)

    def export_json(self, db: Session, project_id: uuid.UUID) -> str:
        dashboard_data = self.get_dashboard_data(db, project_id)
        return research_export_service.export_json(dashboard_data.model_dump())

    def export_markdown(self, db: Session, project_id: uuid.UUID) -> str:
        dashboard_data = self.get_dashboard_data(db, project_id)
        return research_export_service.export_markdown(dashboard_data.model_dump())

    def export_pdf(self, db: Session, project_id: uuid.UUID) -> bytes:
        dashboard_data = self.get_dashboard_data(db, project_id)
        return research_export_service.export_pdf(dashboard_data.model_dump())

research_insight_service = ResearchInsightService()
