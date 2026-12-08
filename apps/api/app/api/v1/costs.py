import uuid
from typing import Dict, Any, List
from fastapi import APIRouter, Body, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_admin,
    require_project_read,
    require_project_write,
)
from app.services.cost_service import CostService

router = APIRouter()


class VersionRestoreRequest(BaseModel):
    version_id: str


class ScenarioCompareRequest(BaseModel):
    sc1: str
    sc2: str


class CostCalculateRequest(BaseModel):
    feature_count: int = 8
    hourly_rate: float = 45.0
    contingency_percentage: float = 15.0


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_costs(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.get_cost_estimation(ctx.project.id)


@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_costs(
    project_id: uuid.UUID,
    payload: Dict[str, Any] = Body(...),
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.update_cost_estimation(ctx.project.id, payload)


@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_costs(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_admin),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.delete_cost_estimation(ctx.project.id)


@router.post("/{project_id}/generate", response_model=Dict[str, Any])
async def generate_cost(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.generate_cost_estimation(ctx.project.id)


@router.post("/{project_id}/calculate", response_model=Dict[str, Any])
async def calculate_cost(
    project_id: uuid.UUID,
    payload: CostCalculateRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.calculate_costs(ctx.project.id, payload.model_dump())


@router.get("/{project_id}/scenarios", response_model=List[Dict[str, Any]])
async def get_cost_scenarios(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.get_scenarios(ctx.project.id)


@router.post("/{project_id}/scenarios/compare", response_model=Dict[str, Any])
async def compare_cost_scenarios(
    project_id: uuid.UUID,
    payload: ScenarioCompareRequest,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.compare_scenarios(ctx.project.id, payload.sc1, payload.sc2)


@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_cost_versions(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.get_versions(ctx.project.id)


@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_cost_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.restore_version(ctx.project.id, payload.version_id)


@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_cost_version(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    return await service.clone_version(ctx.project.id)


@router.get("/{project_id}/export")
async def export_cost(
    project_id: uuid.UUID,
    format: str = "markdown",
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    service = CostService(db)
    result = await service.export_cost_estimation(ctx.project.id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    return result
