from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.modules.pricing.schemas import PricingReportResponse, PricingSummaryResponse, PricingSnapshotResponse
from app.modules.pricing.service import pricing_service

router = APIRouter(prefix="/projects/{project_id}/pricing", tags=["pricing"])


@router.post("/analyze", response_model=PricingReportResponse, status_code=status.HTTP_200_OK)
async def generate_pricing_intelligence(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await pricing_service.generate_pricing_intelligence(db, project_id=ctx.project.id)


@router.get("", response_model=PricingReportResponse)
async def get_pricing_report(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await pricing_service.get_pricing_report(db, project_id=ctx.project.id)
    if not report.get("analysis"):
        raise HTTPException(status_code=404, detail="Pricing intelligence not found")
    return report


@router.get("/summary", response_model=PricingSummaryResponse)
async def get_pricing_summary(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    report = await pricing_service.get_pricing_report(db, project_id=ctx.project.id)
    analysis = report.get("analysis")
    if not analysis:
        raise HTTPException(status_code=404, detail="Pricing summary not found")

    return PricingSummaryResponse(
        lowest_price=analysis.lowest_price,
        highest_price=analysis.highest_price,
        average_price=analysis.average_price,
        median_price=analysis.median_price,
    )


@router.get("/history", response_model=List[PricingSnapshotResponse])
async def get_pricing_history(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await pricing_service.get_pricing_history(db, project_id=ctx.project.id)
