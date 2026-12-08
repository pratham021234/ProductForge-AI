from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.modules.positioning.schemas import (
    PositioningReportResponse,
    CompetitiveAdvantageResponse,
    DifferentiatorResponse,
    MarketPositionResponse,
    CompetitiveMoatResponse,
)
from app.modules.positioning.service import positioning_service

router = APIRouter(prefix="/projects/{project_id}", tags=["positioning"])


@router.post("/positioning/generate", response_model=PositioningReportResponse, status_code=status.HTTP_200_OK)
async def generate_positioning(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await positioning_service.generate_positioning(
        db, project_id=ctx.project.id, user_id=ctx.user.id
    )


@router.get("/positioning", response_model=Optional[PositioningReportResponse])
async def get_positioning(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await positioning_service.get_positioning(db, project_id=ctx.project.id)
    if not report:
        raise HTTPException(status_code=404, detail="Positioning report not found")
    return report


@router.get("/advantages", response_model=List[CompetitiveAdvantageResponse])
async def get_advantages(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await positioning_service.get_positioning(db, project_id=ctx.project.id)
    if not report:
        raise HTTPException(status_code=404, detail="Positioning report not found")
    return report.advantages


@router.get("/differentiators", response_model=List[DifferentiatorResponse])
async def get_differentiators(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await positioning_service.get_positioning(db, project_id=ctx.project.id)
    if not report:
        raise HTTPException(status_code=404, detail="Positioning report not found")
    return report.differentiators


@router.get("/market-position", response_model=List[MarketPositionResponse])
async def get_market_positions(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await positioning_service.get_positioning(db, project_id=ctx.project.id)
    if not report:
        raise HTTPException(status_code=404, detail="Positioning report not found")
    return report.market_positions


@router.get("/moats", response_model=List[CompetitiveMoatResponse])
async def get_moats(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await positioning_service.get_positioning(db, project_id=ctx.project.id)
    if not report:
        raise HTTPException(status_code=404, detail="Positioning report not found")
    return report.moats
