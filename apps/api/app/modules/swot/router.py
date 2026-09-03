from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.modules.swot.schemas import SWOTAnalysisResponse
from app.modules.swot.service import swot_service

router = APIRouter(prefix="/projects/{project_id}", tags=["swot"])

@router.post("/competitors/{competitor_id}/swot", response_model=SWOTAnalysisResponse, status_code=status.HTTP_200_OK)
async def generate_swot(
    project_id: UUID,
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    swot = await swot_service.generate_swot_for_competitor(db, project_id=project_id, competitor_id=competitor_id)
    return swot

@router.get("/competitors/{competitor_id}/swot", response_model=Optional[SWOTAnalysisResponse])
async def get_swot(
    project_id: UUID,
    competitor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    swot = await swot_service.get_swot(db, project_id=project_id, competitor_id=competitor_id)
    if not swot:
        raise HTTPException(status_code=404, detail="SWOT analysis not found")
    return swot

@router.post("/swot/generate-all", response_model=List[SWOTAnalysisResponse], status_code=status.HTTP_200_OK)
async def generate_all_swot(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    swots = await swot_service.generate_all_swots(db, project_id=project_id)
    return swots

@router.get("/swot", response_model=List[SWOTAnalysisResponse])
async def get_all_swots(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    swots = await swot_service.get_all_swots(db, project_id=project_id)
    return swots
