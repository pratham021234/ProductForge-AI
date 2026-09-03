import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.agents.pm_agent.services.pm_agent_service import pm_agent_service

router = APIRouter(tags=["PM Agent"])

@router.post("/projects/{project_id}/pm-agent/generate")
async def run_pm_agent(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    """
    Trigger the autonomous PM Agent to execute the entire product planning workflow:
    Analyze -> Feature Generation -> Priority Scoring -> MVP Scope -> PRDs.
    """
    return await pm_agent_service.run_pm_agent(db, project_id)
