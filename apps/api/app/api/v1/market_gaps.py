from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.schemas.competitor import MarketGapResponse
from app.services.market_gap_service import market_gap_service

router = APIRouter(prefix="/projects/{project_id}/market-gaps", tags=["market-gaps"])


@router.post("/generate", response_model=List[MarketGapResponse], status_code=status.HTTP_200_OK)
async def generate_market_gaps(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await market_gap_service.generate_market_gaps(db, project_id=ctx.project.id)


@router.get("", response_model=List[MarketGapResponse])
async def get_market_gaps(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await market_gap_service.get_market_gaps(db, project_id=ctx.project.id)
