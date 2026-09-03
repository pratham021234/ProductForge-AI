import uuid
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
import logging

from app.modules.jtbd.models import JTBDReport
from app.modules.jtbd.schemas import JTBDReportCreate, JTBDReportUpdate
from app.modules.jtbd.repositories import jtbd_repository
from app.modules.jtbd.agent import jtbd_agent

from app.services.project import project_service
from app.modules.customer_research.repositories import customer_research_repository, icp_repository
from app.models.project import Project

logger = logging.getLogger(__name__)

class JTBDService:
    async def generate_report(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID) -> JTBDReport:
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

        # Generate report via agent
        try:
            report_create = await jtbd_agent.generate_jtbd_report(project_data, personas_data, icp_data)
        except Exception as e:
            logger.error(f"Error calling JTBD Agent: {e}")
            raise Exception("Failed to generate JTBD report")

        # Save to DB
        return jtbd_repository.create(db=db, project_id=project_id, created_by=user_id, obj_in=report_create)

    def get_report(self, db: Session, project_id: uuid.UUID) -> Optional[JTBDReport]:
        return jtbd_repository.get_by_project(db, project_id)

    def update_report(self, db: Session, project_id: uuid.UUID, report_in: JTBDReportUpdate) -> Optional[JTBDReport]:
        report = jtbd_repository.get_by_project(db, project_id)
        if not report:
            return None
        return jtbd_repository.update(db, db_obj=report, obj_in=report_in)

    def delete_report(self, db: Session, project_id: uuid.UUID) -> bool:
        report = jtbd_repository.get_by_project(db, project_id)
        if not report:
            return False
        jtbd_repository.delete(db, db_obj=report)
        return True

    def get_history(self, db: Session, project_id: uuid.UUID, limit: int = 10) -> List[JTBDReport]:
        return jtbd_repository.get_history_by_project(db, project_id, limit)

jtbd_service = JTBDService()
