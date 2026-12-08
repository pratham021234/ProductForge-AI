import uuid
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.modules.prd.models import PRDDocument
from app.modules.prd.schemas import PRDDocumentResponse
from app.modules.prd.service import prd_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(tags=["PRD Generator"])


async def _authorize_prd(db, prd_id: uuid.UUID, user_id: uuid.UUID) -> PRDDocument:
    res = await db.execute(select(PRDDocument).filter(PRDDocument.id == prd_id))
    prd = res.scalars().first()
    if not prd:
        raise HTTPException(status_code=404, detail="PRD not found")
    project = await project_repo.get(db, id=prd.project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="PRD not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="PRD not found")
    return prd


@router.post("/projects/{project_id}/prd/generate", response_model=PRDDocumentResponse)
async def generate_prd(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: Session = Depends(get_db),
):
    return await prd_service.generate_prd(db, ctx.project.id, generated_by=ctx.user.email)


@router.get("/projects/{project_id}/prd", response_model=PRDDocumentResponse)
def get_project_prd(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    return prd_service.get_prd_by_project(db, ctx.project.id)


@router.get("/prd/{id}", response_model=PRDDocumentResponse)
async def get_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prd(db, id, current_user.id)
    return prd_service.get_prd(db, id)


@router.post("/prd/{id}/regenerate", response_model=PRDDocumentResponse)
async def regenerate_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prd(db, id, current_user.id)
    return await prd_service.regenerate_prd(db, id, generated_by=current_user.email)


@router.delete("/prd/{id}")
async def delete_prd(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prd(db, id, current_user.id)
    prd_service.delete_prd(db, id)
    return {"status": "success"}


@router.get("/prd/{id}/export/markdown")
async def export_prd_markdown(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prd(db, id, current_user.id)
    prd = prd_service.get_prd(db, id)
    return Response(
        content=prd.markdown_content,
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename=productforge_prd_{prd.project_id}.md"},
    )
