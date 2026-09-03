from uuid import UUID
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.dependencies.rbac import get_membership
from app.schemas.project import Project, ProjectCreate, ProjectUpdate, PaginatedProjectsResponse
from app.models.user import User
from app.services.project import project_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(prefix="/projects", tags=["projects"])

async def verify_project_access(db: AsyncSession, project_id: UUID, user_id: UUID, require_admin: bool = False):
    project = await project_repo.get(db, id=project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Project not found")
        
    membership = await membership_repo.get_by_user_and_org(db, user_id=user_id, organization_id=project.organization_id)
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of the project's organization")
        
    if require_admin and membership.role not in ["owner", "admin"]:
        # Members can only edit their own projects
        if membership.role == "member" and project.created_by != user_id:
            raise HTTPException(status_code=403, detail="Insufficient permissions to modify this project")
            
    return project

@router.post("", response_model=Project, status_code=status.HTTP_201_CREATED)
async def create_project(
    data: ProjectCreate,
    organization_id: UUID = Query(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify membership (any role can create a project)
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    return await project_service.create_project(db, data=data, organization_id=organization_id, user_id=current_user.id)

@router.get("", response_model=PaginatedProjectsResponse)
async def list_projects(
    organization_id: UUID = Query(...),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    industry: Optional[str] = None,
    country: Optional[str] = None,
    project_status: Optional[str] = None,
    is_archived: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    
    items, total = await project_service.list_projects(
        db,
        organization_id=organization_id,
        page=page,
        size=size,
        search=search,
        industry=industry,
        country=country,
        status=project_status,
        is_archived=is_archived
    )
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size,
        "pages": (total + size - 1) // size
    }

@router.get("/{project_id}", response_model=Project)
async def get_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await verify_project_access(db, project_id, current_user.id)

@router.put("/{project_id}", response_model=Project)
async def update_project(
    project_id: UUID,
    data: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await verify_project_access(db, project_id, current_user.id, require_admin=True)
    return await project_service.update_project(db, project_id, data, current_user.id)

@router.post("/{project_id}/duplicate", response_model=Project)
async def duplicate_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await verify_project_access(db, project_id, current_user.id) # Any member can duplicate
    return await project_service.duplicate_project(db, project_id, current_user.id)

@router.post("/{project_id}/archive", response_model=Project)
async def archive_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await verify_project_access(db, project_id, current_user.id, require_admin=True)
    return await project_service.archive_project(db, project_id, current_user.id)

@router.post("/{project_id}/restore", response_model=Project)
async def restore_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await verify_project_access(db, project_id, current_user.id, require_admin=True)
    return await project_service.restore_project(db, project_id, current_user.id)

@router.delete("/{project_id}")
async def delete_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await verify_project_access(db, project_id, current_user.id, require_admin=True)
    return await project_service.soft_delete_project(db, project_id, current_user.id)
