import uuid
from typing import Any, Dict, List
from fastapi import APIRouter, Body, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_admin,
    require_project_read,
    require_project_write,
)
from app.services.roadmap_service import RoadmapService

router = APIRouter()


class VersionRestoreRequest(BaseModel):
    version_id: str


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_roadmap(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_roadmap(ctx.project.id)


@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_roadmap(
    project_id: uuid.UUID,
    content: Dict[str, Any] = Body(...),
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.update_roadmap(ctx.project.id, content)


@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_roadmap(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_admin),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.delete_roadmap(ctx.project.id)


@router.post("/{project_id}/generate", response_model=Dict[str, Any])
@router.post("/{project_id}/regenerate", response_model=Dict[str, Any])
async def generate_roadmap(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.generate_roadmap(ctx.project.id)


@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_roadmap_versions(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_versions(ctx.project.id)


@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_roadmap_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.restore_version(ctx.project.id, payload.version_id)


@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_roadmap_version(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.clone_version(ctx.project.id)


@router.get("/{project_id}/sprints", response_model=List[Dict[str, Any]])
async def get_roadmap_sprints(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_sprints(ctx.project.id)


@router.get("/{project_id}/milestones", response_model=List[Dict[str, Any]])
async def get_roadmap_milestones(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_milestones(ctx.project.id)


@router.get("/{project_id}/dependencies", response_model=List[Dict[str, Any]])
async def get_roadmap_dependencies(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_dependencies(ctx.project.id)


@router.get("/{project_id}/releases", response_model=List[Dict[str, Any]])
async def get_roadmap_releases(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    return await service.get_releases(ctx.project.id)


@router.get("/{project_id}/export")
async def export_roadmap(
    project_id: uuid.UUID,
    format: str = "markdown",
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = RoadmapService(db)
    result = await service.export_roadmap(ctx.project.id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    return result
