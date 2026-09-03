from uuid import UUID
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.competitor import CompetitorResponse
from app.services.competitor_research import competitor_research_service
from app.repositories.competitor import competitor_repo

# We create two routers for the paths described in the prompt
project_competitors_router = APIRouter(prefix="/projects/{project_id}/competitors", tags=["competitor-research"])
competitor_id_router = APIRouter(prefix="/competitors", tags=["competitor-research"])

@project_competitors_router.post("/research", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def research_all_competitors(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = await competitor_research_service.research_all_competitors(db, project_id=project_id)
    return {"success": True, "count": len(results)}

@project_competitors_router.get("", response_model=List[CompetitorResponse])
async def list_competitors(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from app.services.competitor import competitor_analysis_service
    analysis = await competitor_analysis_service.get_analysis(db, project_id=project_id)
    if not analysis:
        return []
    
    competitors = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
    return competitors

@competitor_id_router.get("/{competitor_id}", response_model=CompetitorResponse)
async def get_competitor_profile(
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    competitor = await competitor_repo.get_with_research(db, id=competitor_id)
    if not competitor:
        raise HTTPException(status_code=404, detail="Competitor not found")
    return competitor

@competitor_id_router.post("/{competitor_id}/refresh", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def refresh_competitor_research(
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    competitor = await competitor_research_service.refresh_competitor_research(db, competitor_id=competitor_id)
    return {"success": True, "competitor_id": str(competitor.id)}

router = APIRouter()
router.include_router(project_competitors_router)
router.include_router(competitor_id_router)

