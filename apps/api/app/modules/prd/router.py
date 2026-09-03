import uuid
import json
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.prd.schemas import PRDDocumentResponse
from app.modules.prd.service import prd_service

router = APIRouter(tags=["PRD Generator"])

@router.post("/projects/{project_id}/prd/generate", response_model=PRDDocumentResponse)
async def generate_prd(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await prd_service.generate_prd(db, project_id, generated_by=current_user.email)

@router.get("/projects/{project_id}/prd", response_model=PRDDocumentResponse)
def get_project_prd(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return prd_service.get_prd_by_project(db, project_id)

@router.get("/prd/{id}", response_model=PRDDocumentResponse)
def get_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # In a real app we'd verify project ownership here too
    return prd_service.get_prd(db, id)

@router.post("/prd/{id}/regenerate", response_model=PRDDocumentResponse)
async def regenerate_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return await prd_service.regenerate_prd(db, id, generated_by=current_user.email)

@router.delete("/prd/{id}")
def delete_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    prd_service.delete_prd(db, id)
    return {"status": "success"}

@router.get("/prd/{id}/export/markdown")
def export_prd_markdown(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    prd = prd_service.get_prd(db, id)
    return Response(
        content=prd.markdown_content, 
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename=productforge_prd_{prd.project_id}.md"}
    )
