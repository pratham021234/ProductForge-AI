import uuid
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, Response, Body, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.services.roadmap_service import RoadmapService
from app.models.user import User

router = APIRouter()

class VersionRestoreRequest(BaseModel):
    version_id: str

@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_roadmap(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get Roadmap generated output (with auto-seeding)."""
    service = RoadmapService(db)
    return await service.get_roadmap(project_id)

@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_roadmap(
    project_id: uuid.UUID,
    content: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update and persist Roadmap plan."""
    service = RoadmapService(db)
    return await service.update_roadmap(project_id, content)

@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_roadmap(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete/Reset Roadmap plan."""
    service = RoadmapService(db)
    return await service.delete_roadmap(project_id)

@router.post("/{project_id}/generate", response_model=Dict[str, Any])
@router.post("/{project_id}/regenerate", response_model=Dict[str, Any])
async def generate_roadmap(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Regenerate Roadmap plan using latest project context."""
    service = RoadmapService(db)
    return await service.generate_roadmap(project_id)

@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_roadmap_versions(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all saved roadmap version snapshots."""
    service = RoadmapService(db)
    return await service.get_versions(project_id)

@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_roadmap_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Restore a previous roadmap version snapshot."""
    service = RoadmapService(db)
    return await service.restore_version(project_id, payload.version_id)

@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_roadmap_version(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clone current roadmap into a new draft."""
    service = RoadmapService(db)
    return await service.clone_version(project_id)

@router.get("/{project_id}/sprints", response_model=List[Dict[str, Any]])
async def get_roadmap_sprints(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get planned sprint breakdown."""
    service = RoadmapService(db)
    return await service.get_sprints(project_id)

@router.get("/{project_id}/milestones", response_model=List[Dict[str, Any]])
async def get_roadmap_milestones(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get strategic milestone roadmap."""
    service = RoadmapService(db)
    return await service.get_milestones(project_id)

@router.get("/{project_id}/dependencies", response_model=List[Dict[str, Any]])
async def get_roadmap_dependencies(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get feature dependency graph and critical path."""
    service = RoadmapService(db)
    return await service.get_dependencies(project_id)

@router.get("/{project_id}/releases", response_model=List[Dict[str, Any]])
async def get_roadmap_releases(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get planned releases and readiness scores."""
    service = RoadmapService(db)
    return await service.get_releases(project_id)

@router.get("/{project_id}/export")
async def export_roadmap(
    project_id: uuid.UUID,
    format: str = "markdown",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export Roadmap in Markdown, JSON, or CSV format."""
    service = RoadmapService(db)
    result = await service.export_roadmap(project_id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    return result
