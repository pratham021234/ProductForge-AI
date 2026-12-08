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
from app.services.architect_service import ArchitectService

router = APIRouter()


class VersionRestoreRequest(BaseModel):
    version_id: str


class VersionCompareRequest(BaseModel):
    v1: str
    v2: str


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_architecture(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.get_architecture(ctx.project.id)


@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_architecture(
    project_id: uuid.UUID,
    content: Dict[str, Any] = Body(...),
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.update_architecture(ctx.project.id, content)


@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_architecture(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_admin),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.delete_architecture(ctx.project.id)


@router.post("/{project_id}/generate", response_model=Dict[str, Any])
@router.post("/{project_id}/regenerate", response_model=Dict[str, Any])
async def generate_architecture(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.generate_architecture(ctx.project.id)


@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_architecture_versions(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.get_versions(ctx.project.id)


@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_architecture_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.restore_version(ctx.project.id, payload.version_id)


@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_architecture_version(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.clone_version(ctx.project.id)


@router.post("/{project_id}/compare", response_model=Dict[str, Any])
async def compare_architecture_versions(
    project_id: uuid.UUID,
    payload: VersionCompareRequest,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.compare_versions(ctx.project.id, payload.v1, payload.v2)


@router.get("/{project_id}/artifacts", response_model=Dict[str, Any])
async def get_architecture_artifacts(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.get_artifacts(ctx.project.id)


@router.get("/{project_id}/openapi", response_model=Dict[str, Any])
async def get_architecture_openapi(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.get_openapi(ctx.project.id)


@router.get("/{project_id}/sql")
async def get_architecture_sql(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    result = await service.get_sql(ctx.project.id)
    return Response(content=result, media_type="text/plain")


@router.get("/{project_id}/diagrams", response_model=Dict[str, str])
async def get_architecture_diagrams(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    return await service.get_diagrams(ctx.project.id)


@router.get("/{project_id}/export")
async def export_architecture(
    project_id: uuid.UUID,
    format: str = "markdown",
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = ArchitectService(db)
    result = await service.export_architecture(ctx.project.id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    if format == "sql":
        return Response(content=result, media_type="text/plain")
    return result
