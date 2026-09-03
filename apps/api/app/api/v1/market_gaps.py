from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.competitor import MarketGapResponse
from app.services.market_gap_service import market_gap_service

router = APIRouter(prefix="/projects/{project_id}/market-gaps", tags=["market-gaps"])

@router.post("/generate", response_model=List[MarketGapResponse], status_code=status.HTTP_200_OK)
async def generate_market_gaps(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    gaps = await market_gap_service.generate_market_gaps(db, project_id=project_id)
    return gaps

@router.get("", response_model=List[MarketGapResponse])
async def get_market_gaps(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    gaps = await market_gap_service.get_market_gaps(db, project_id=project_id)
    return gaps
