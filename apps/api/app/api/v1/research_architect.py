import uuid
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, Response, Body, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.services.architect_service import ArchitectService
from app.models.user import User

router = APIRouter()

class VersionRestoreRequest(BaseModel):
    version_id: str

class VersionCompareRequest(BaseModel):
    v1: str
    v2: str

@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_architecture(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get Architecture generated output (with auto-seeding)."""
    service = ArchitectService(db)
    return await service.get_architecture(project_id)

@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_architecture(
    project_id: uuid.UUID,
    content: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update and persist Architecture specification."""
    service = ArchitectService(db)
    return await service.update_architecture(project_id, content)

@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_architecture(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete/Reset Architecture specification."""
    service = ArchitectService(db)
    return await service.delete_architecture(project_id)

@router.post("/{project_id}/generate", response_model=Dict[str, Any])
@router.post("/{project_id}/regenerate", response_model=Dict[str, Any])
async def generate_architecture(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Regenerate Architecture specification using latest project context."""
    service = ArchitectService(db)
    return await service.generate_architecture(project_id)

@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_architecture_versions(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all saved architecture version snapshots."""
    service = ArchitectService(db)
    return await service.get_versions(project_id)

@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_architecture_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Restore a previous architecture version snapshot."""
    service = ArchitectService(db)
    return await service.restore_version(project_id, payload.version_id)

@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_architecture_version(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clone current architecture into a new draft."""
    service = ArchitectService(db)
    return await service.clone_version(project_id)

@router.post("/{project_id}/compare", response_model=Dict[str, Any])
async def compare_architecture_versions(
    project_id: uuid.UUID,
    payload: VersionCompareRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Compare two architecture versions."""
    service = ArchitectService(db)
    return await service.compare_versions(project_id, payload.v1, payload.v2)

@router.get("/{project_id}/artifacts", response_model=Dict[str, Any])
async def get_architecture_artifacts(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all separate architecture artifacts."""
    service = ArchitectService(db)
    return await service.get_artifacts(project_id)

@router.get("/{project_id}/openapi", response_model=Dict[str, Any])
async def get_architecture_openapi(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get OpenAPI 3.0 specification."""
    service = ArchitectService(db)
    return await service.get_openapi(project_id)

@router.get("/{project_id}/sql")
async def get_architecture_sql(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SQL DDL schema."""
    service = ArchitectService(db)
    result = await service.get_sql(project_id)
    return Response(content=result, media_type="text/plain")

@router.get("/{project_id}/diagrams", response_model=Dict[str, str])
async def get_architecture_diagrams(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get Mermaid diagrams (ER and System Architecture)."""
    service = ArchitectService(db)
    return await service.get_diagrams(project_id)

@router.get("/{project_id}/export")
async def export_architecture(
    project_id: uuid.UUID,
    format: str = "markdown",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export Architecture in Markdown, JSON, SQL, or OpenAPI format."""
    service = ArchitectService(db)
    result = await service.export_architecture(project_id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    if format == "sql":
        return Response(content=result, media_type="text/plain")
    return result
