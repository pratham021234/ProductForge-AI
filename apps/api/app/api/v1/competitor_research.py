from uuid import UUID
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.repositories.competitor import competitor_repo
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo
from app.schemas.competitor import CompetitorResponse
from app.services.competitor_research import competitor_research_service

project_competitors_router = APIRouter(prefix="/projects/{project_id}/competitors", tags=["competitor-research"])
competitor_id_router = APIRouter(prefix="/competitors", tags=["competitor-research"])


async def _authorize_competitor(db: AsyncSession, competitor_id: UUID, user_id: UUID):
    competitor = await competitor_repo.get_with_research(db, id=competitor_id)
    if not competitor:
        raise HTTPException(status_code=404, detail="Competitor not found")
    project = await project_repo.get(db, id=competitor.project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Competitor not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Competitor not found")
    return competitor


@project_competitors_router.post("/research", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def research_all_competitors(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    results = await competitor_research_service.research_all_competitors(db, project_id=ctx.project.id)
    return {"success": True, "count": len(results)}


@project_competitors_router.get("", response_model=List[CompetitorResponse])
async def list_competitors(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    from app.services.competitor import competitor_analysis_service
    analysis = await competitor_analysis_service.get_analysis(db, project_id=ctx.project.id)
    if not analysis:
        return []
    return await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)


@competitor_id_router.get("/{competitor_id}", response_model=CompetitorResponse)
async def get_competitor_profile(
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return await _authorize_competitor(db, competitor_id, current_user.id)


@competitor_id_router.post("/{competitor_id}/refresh", response_model=Dict[str, Any], status_code=status.HTTP_200_OK)
async def refresh_competitor_research(
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_competitor(db, competitor_id, current_user.id)
    competitor = await competitor_research_service.refresh_competitor_research(db, competitor_id=competitor_id)
    return {"success": True, "competitor_id": str(competitor.id)}


router = APIRouter()
router.include_router(project_competitors_router)
router.include_router(competitor_id_router)
