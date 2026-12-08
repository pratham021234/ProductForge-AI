from uuid import UUID
from typing import Optional
from fastapi import APIRouter, Depends, Query, Path
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.schemas.idea_validation import (
    IdeaValidationDetailResponse,
    ValidationVersionItem,
    ValidationComparisonResponse,
    ValidationTrendsResponse,
    RegenerateValidationRequest,
    PaginatedValidationVersionsResponse,
)
from app.services.idea_validation import IdeaValidationService

router = APIRouter(prefix="/projects/{project_id}/validation", tags=["idea-validation"])


def get_service(db: AsyncSession = Depends(get_db)):
    return IdeaValidationService(db)


@router.get("", response_model=IdeaValidationDetailResponse)
async def get_idea_validation(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    service: IdeaValidationService = Depends(get_service),
):
    """Gets the active validation report and score breakdown for the project."""
    return await service.get_validation(ctx.project.id)


@router.post("/analyze", response_model=IdeaValidationDetailResponse, status_code=200)
async def analyze_idea(
    project_id: UUID,
    request: Optional[RegenerateValidationRequest] = None,
    ctx: ProjectAccessContext = Depends(require_project_write),
    service: IdeaValidationService = Depends(get_service),
):
    """Triggers the Validation Agent to evaluate or regenerate the idea."""
    return await service.analyze_idea(ctx.project.id, request=request, user_id=ctx.user.id)


@router.get("/versions", response_model=PaginatedValidationVersionsResponse)
async def list_validation_versions(
    project_id: UUID,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    ctx: ProjectAccessContext = Depends(require_project_read),
    service: IdeaValidationService = Depends(get_service),
):
    """Retrieves paginated validation version history."""
    return await service.list_versions(ctx.project.id, page=page, size=size)


@router.get("/versions/{version_id}", response_model=ValidationVersionItem)
async def get_validation_version(
    project_id: UUID,
    version_id: UUID = Path(...),
    ctx: ProjectAccessContext = Depends(require_project_read),
    service: IdeaValidationService = Depends(get_service),
):
    """Gets details for a specific validation snapshot version."""
    return await service.get_version(ctx.project.id, version_id)


@router.post("/versions/{version_id}/restore", response_model=IdeaValidationDetailResponse)
async def restore_validation_version(
    project_id: UUID,
    version_id: UUID = Path(...),
    ctx: ProjectAccessContext = Depends(require_project_write),
    service: IdeaValidationService = Depends(get_service),
):
    """Restores a previous validation snapshot as the active project validation."""
    return await service.restore_version(ctx.project.id, version_id, user_id=ctx.user.id)


@router.get("/compare", response_model=ValidationComparisonResponse)
async def compare_validation_versions(
    project_id: UUID,
    source_id: Optional[UUID] = Query(None, description="Source/base version ID"),
    target_id: Optional[UUID] = Query(None, description="Target/comparison version ID"),
    ctx: ProjectAccessContext = Depends(require_project_read),
    service: IdeaValidationService = Depends(get_service),
):
    """Generates side-by-side diff and metric deltas between two validation versions."""
    return await service.compare_versions(
        ctx.project.id, source_version_id=source_id, target_version_id=target_id
    )


@router.get("/trends", response_model=ValidationTrendsResponse)
async def get_validation_trends(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    service: IdeaValidationService = Depends(get_service),
):
    """Returns historical progression trend analytics for chart visualizations."""
    return await service.get_trends(ctx.project.id)
