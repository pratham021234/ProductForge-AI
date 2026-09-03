import uuid
from typing import Optional
from sqlalchemy.orm import Session
import logging

from app.modules.journey_mapping.models import UserJourneyMap
from app.modules.journey_mapping.schemas import UserJourneyMapCreate
from app.modules.journey_mapping.repositories import journey_mapping_repository
from app.modules.journey_mapping.agent import journey_mapping_agent

from app.services.project import project_service
from app.modules.customer_research.repositories import customer_research_repository, icp_repository
from app.modules.jtbd.repositories import jtbd_repository

logger = logging.getLogger(__name__)

class JourneyMappingService:
    async def generate_journey(self, db: Session, project_id: uuid.UUID) -> UserJourneyMap:
        project = project_service.get_project(db, project_id)
        if not project:
            raise Exception("Project not found")

        # Gather context
        project_data = {
            "name": project.name,
            "description": project.description,
            "industry": project.industry,
            "country": project.country
        }

        # Get Personas
        research = customer_research_repository.get_by_project(db, project_id)
        personas_data = []
        if research and research.personas:
            for p in research.personas:
                personas_data.append({
                    "name": p.name,
                    "role": p.role,
                    "description": p.description,
                    "goals": p.goals,
                    "pain_points": p.pain_points
                })

        # Get ICP
        icp = icp_repository.get_latest_by_project(db, project_id)
        icp_data = {}
        if icp:
            icp_data = {
                "customer_segment": icp.customer_segment,
                "buyer_type": icp.buyer_type,
                "pain_points": icp.pain_points,
                "goals": icp.goals,
                "executive_summary": icp.executive_summary
            }

        # Get JTBD
        jtbd = jtbd_repository.get_by_project(db, project_id)
        jtbd_data = {}
        if jtbd:
            jtbd_data = {
                "functional_jobs": jtbd.functional_jobs,
                "emotional_jobs": jtbd.emotional_jobs,
                "pain_points": jtbd.pain_points,
                "desired_outcomes": jtbd.desired_outcomes
            }

        # Generate journey via agent
        try:
            map_create = await journey_mapping_agent.generate_journey_map(project_data, personas_data, icp_data, jtbd_data)
        except Exception as e:
            logger.error(f"Error calling Journey Mapping Agent: {e}")
            raise Exception("Failed to generate User Journey Map")

        # Save to DB
        return journey_mapping_repository.create(db=db, project_id=project_id, obj_in=map_create)

    def get_journey(self, db: Session, project_id: uuid.UUID) -> Optional[UserJourneyMap]:
        return journey_mapping_repository.get_by_project(db, project_id)

journey_mapping_service = JourneyMappingService()
