import uuid
from typing import List
from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.modules.module5_prioritization.schemas import Module5FeaturePriorityResponse, Module5PriorityUpdate
from app.modules.module5_prioritization.service import module5_prioritization_service

router = APIRouter(prefix="/projects/{project_id}/module5-prioritization", tags=["Module 5 Prioritization"])

@router.post("/generate")
async def generate_prioritization(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await module5_prioritization_service.generate_priorities(db, project_id, generated_by=current_user.email)

@router.get("", response_model=List[Module5FeaturePriorityResponse])
async def get_priorities(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await module5_prioritization_service.get_priorities(db, project_id)

@router.put("/{feature_id}", response_model=Module5FeaturePriorityResponse)
async def update_priority(
    project_id: uuid.UUID,
    feature_id: uuid.UUID,
    update_data: Module5PriorityUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await module5_prioritization_service.update_priority(db, feature_id, update_data)

@router.get("/export")
async def export_prioritization(
    project_id: uuid.UUID,
    format: str = "json",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = await module5_prioritization_service.export_priorities(db, project_id, format)
    
    if format == "markdown":
        return Response(content=data, media_type="text/markdown")
    return data
