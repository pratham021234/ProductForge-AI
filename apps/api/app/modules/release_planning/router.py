import uuid
import json
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.release_planning.schemas import ReleasePlanResponse
from app.modules.release_planning.service import release_planning_service

router = APIRouter(prefix="/projects/{project_id}/release-plans", tags=["Release Planning"])

@router.post("/generate", response_model=ReleasePlanResponse)
async def generate_release_plan(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await release_planning_service.generate_plan(db, project_id)

@router.get("", response_model=ReleasePlanResponse)
def get_release_plan(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return release_planning_service.get_plan(db, project_id)

@router.get("/export")
def export_release_plan(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    plan = release_planning_service.get_plan(db, project_id)
    # Simple JSON export to start. Frontend can format as Markdown/PDF.
    plan_dict = plan.model_dump(mode='json')
    return Response(
        content=json.dumps(plan_dict, indent=2), 
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename=release_plan_{project_id}.json"}
    )
