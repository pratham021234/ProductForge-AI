import uuid
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.competitor import (
    CompetitorResponse,
    CompetitorComparisonResponse,
    PricingAnalysisResponse,
    FeatureMatrixResponse,
    MarketGapResponse,
)
from app.services.competitor_research_service import CompetitorResearchService
from app.repositories.competitor_repository import CompetitorRepository

router = APIRouter(prefix="/projects/{project_id}/competitor-analysis", tags=["competitor-intelligence"])

@router.get("", response_model=Dict[str, Any])
async def get_competitor_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieves full competitor intelligence (competitors, pricing, features, market gaps)."""
    service = CompetitorResearchService(db)
    return await service.get_competitor_analysis(project_id)

@router.get("/competitors", response_model=List[CompetitorResponse])
async def list_competitors(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Lists competitors for a specific project."""
    repo = CompetitorRepository(db)
    return await repo.get_competitors_by_project(project_id)

@router.get("/compare", response_model=CompetitorComparisonResponse)
async def compare_competitors(
    project_id: uuid.UUID,
    competitor_ids: Optional[List[uuid.UUID]] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generates side-by-side comparison across up to 3 competitors."""
    service = CompetitorResearchService(db)
    return await service.get_competitor_comparison(project_id, competitor_ids=competitor_ids)

@router.post("/generate", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def generate_competitor_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Triggers the Competitor AI Agent to research the project landscape."""
    service = CompetitorResearchService(db)
    data = await service.get_competitor_analysis(project_id)
    return {"success": True, "count": len(data.get("competitors", []))}

@router.post("/regenerate", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def regenerate_competitor_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Regenerates the competitor analysis."""
    service = CompetitorResearchService(db)
    data = await service.get_competitor_analysis(project_id)
    return {"success": True, "count": len(data.get("competitors", []))}
