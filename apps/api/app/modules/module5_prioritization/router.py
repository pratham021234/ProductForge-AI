import uuid
from typing import List
from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.modules.module5_prioritization.schemas import Module5FeaturePriorityResponse, Module5PriorityUpdate
from app.modules.module5_prioritization.service import module5_prioritization_service

router = APIRouter(prefix="/projects/{project_id}/module5-prioritization", tags=["Module 5 Prioritization"])


@router.post("/generate")
async def generate_prioritization(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await module5_prioritization_service.generate_priorities(
        db, ctx.project.id, generated_by=ctx.user.email
    )


@router.get("", response_model=List[Module5FeaturePriorityResponse])
async def get_priorities(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await module5_prioritization_service.get_priorities(db, ctx.project.id)


@router.put("/{feature_id}", response_model=Module5FeaturePriorityResponse)
async def update_priority(
    project_id: uuid.UUID,
    feature_id: uuid.UUID,
    update_data: Module5PriorityUpdate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await module5_prioritization_service.update_priority(db, feature_id, update_data)


@router.get("/export")
async def export_prioritization(
    project_id: uuid.UUID,
    format: str = "json",
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    data = await module5_prioritization_service.export_priorities(db, ctx.project.id, format)
    if format == "markdown":
        return Response(content=data, media_type="text/markdown")
    return data
