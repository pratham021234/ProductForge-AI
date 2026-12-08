import uuid
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.schemas.competitor import (
    CompetitorResponse,
    CompetitorComparisonResponse,
)
from app.services.competitor_research_service import CompetitorResearchService
from app.repositories.competitor_repository import CompetitorRepository

router = APIRouter(prefix="/projects/{project_id}/competitor-analysis", tags=["competitor-intelligence"])


@router.get("", response_model=Dict[str, Any])
async def get_competitor_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Retrieves full competitor intelligence (competitors, pricing, features, market gaps)."""
    service = CompetitorResearchService(db)
    return await service.get_competitor_analysis(ctx.project.id)


@router.get("/competitors", response_model=List[CompetitorResponse])
async def list_competitors(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Lists competitors for a specific project."""
    repo = CompetitorRepository(db)
    return await repo.get_competitors_by_project(ctx.project.id)


@router.get("/compare", response_model=CompetitorComparisonResponse)
async def compare_competitors(
    project_id: uuid.UUID,
    competitor_ids: Optional[List[uuid.UUID]] = Query(None),
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Generates side-by-side comparison across up to 3 competitors."""
    service = CompetitorResearchService(db)
    return await service.get_competitor_comparison(ctx.project.id, competitor_ids=competitor_ids)


@router.post("/generate", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_competitor_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    """Triggers the Competitor AI Agent to research the project landscape."""
    service = CompetitorResearchService(db)
    data = await service.get_competitor_analysis(ctx.project.id)
    return {"success": True, "count": len(data.get("competitors", []))}


@router.post("/regenerate", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def regenerate_competitor_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    """Regenerates the competitor analysis."""
    service = CompetitorResearchService(db)
    data = await service.get_competitor_analysis(ctx.project.id)
    return {"success": True, "count": len(data.get("competitors", []))}
