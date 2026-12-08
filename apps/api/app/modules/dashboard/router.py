from uuid import UUID
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.api.dependencies import ProjectAccessContext, get_db, require_project_read
from app.repositories.competitor import competitor_analysis_repo, competitor_repo
from app.modules.pricing.repository import pricing_analysis_repo, competitor_pricing_repo
from app.modules.positioning.repository import positioning_repo
from app.models.competitor import MarketGap

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/projects/{project_id}/competitor-summary", response_model=Dict[str, Any])
async def get_competitor_dashboard_summary(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    project_id = ctx.project.id
    # 1. Total Competitors
    analysis = await competitor_analysis_repo.get_by_project(db, project_id=project_id)
    total_competitors = 0
    if analysis:
        comps = await competitor_repo.get_by_analysis(db, analysis_id=analysis.id)
        total_competitors = len(comps)

    # 2. Average Pricing
    avg_pricing = 0.0
    pricing_analysis = await pricing_analysis_repo.get_by_project(db, project_id=project_id)
    if pricing_analysis:
        result = await db.execute(
            select(func.avg(competitor_pricing_repo.model.average_price))
            .filter(competitor_pricing_repo.model.pricing_analysis_id == pricing_analysis.id)
        )
        val = result.scalar()
        if val:
            avg_pricing = float(val)

    # 3. Market Gap Count
    market_gap_count = 0
    if analysis:
        result = await db.execute(
            select(func.count(MarketGap.id))
            .filter(MarketGap.competitor_analysis_id == analysis.id)
        )
        market_gap_count = result.scalar() or 0

    # 4. Market Opportunity Score (Mock calculated from positioning if exists, else default)
    positioning = await positioning_repo.get_by_project(db, project_id=project_id)
    opportunity_score = 0.0
    differentiation_score = 0.0
    if positioning and positioning.market_positions:
        # average confidence of market positions
        opportunity_score = sum([p.confidence_score for p in positioning.market_positions]) / len(positioning.market_positions)
    if positioning and positioning.differentiators:
        # average importance of differentiators
        differentiation_score = sum([d.importance_score for d in positioning.differentiators]) / len(positioning.differentiators)

    # Competition Intensity (heuristics)
    intensity = "Low"
    if total_competitors > 5:
        intensity = "High"
    elif total_competitors > 2:
        intensity = "Medium"

    return {
        "total_competitors": total_competitors,
        "average_pricing": avg_pricing,
        "market_gap_count": market_gap_count,
        "opportunity_score": opportunity_score,
        "differentiation_score": differentiation_score,
        "competition_intensity": intensity
    }
