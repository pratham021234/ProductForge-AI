import uuid
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, Response, Body, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.services.cost_service import CostService
from app.models.user import User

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
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get Cost Estimation report with auto-seeding."""
    service = CostService(db)
    return await service.get_cost_estimation(project_id)

@router.put("/{project_id}", response_model=Dict[str, Any])
async def update_costs(
    project_id: uuid.UUID,
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update and persist Cost Estimation report."""
    service = CostService(db)
    return await service.update_cost_estimation(project_id, payload)

@router.delete("/{project_id}", response_model=Dict[str, Any])
async def delete_costs(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete/Reset Cost Estimation report."""
    service = CostService(db)
    return await service.delete_cost_estimation(project_id)

@router.post("/{project_id}/generate", response_model=Dict[str, Any])
async def generate_cost(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Regenerate Cost Estimation via Agent."""
    service = CostService(db)
    return await service.generate_cost_estimation(project_id)

@router.post("/{project_id}/calculate", response_model=Dict[str, Any])
async def calculate_cost(
    project_id: uuid.UUID,
    payload: CostCalculateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Calculate deterministic development cost and timeline from parameters."""
    service = CostService(db)
    return await service.calculate_costs(project_id, payload.model_dump())

@router.get("/{project_id}/scenarios", response_model=List[Dict[str, Any]])
async def get_cost_scenarios(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get financial growth scenarios (Bootstrapped, Startup, Enterprise)."""
    service = CostService(db)
    return await service.get_scenarios(project_id)

@router.post("/{project_id}/scenarios/compare", response_model=Dict[str, Any])
async def compare_cost_scenarios(
    project_id: uuid.UUID,
    payload: ScenarioCompareRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Compare two growth scenarios side-by-side."""
    service = CostService(db)
    return await service.compare_scenarios(project_id, payload.sc1, payload.sc2)

@router.get("/{project_id}/versions", response_model=List[Dict[str, Any]])
async def get_cost_versions(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all saved cost estimation version snapshots."""
    service = CostService(db)
    return await service.get_versions(project_id)

@router.post("/{project_id}/restore", response_model=Dict[str, Any])
async def restore_cost_version(
    project_id: uuid.UUID,
    payload: VersionRestoreRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Restore a previous cost estimation snapshot."""
    service = CostService(db)
    return await service.restore_version(project_id, payload.version_id)

@router.post("/{project_id}/clone", response_model=Dict[str, Any])
async def clone_cost_version(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clone current cost estimation into a new draft."""
    service = CostService(db)
    return await service.clone_version(project_id)

@router.get("/{project_id}/export")
async def export_cost(
    project_id: uuid.UUID,
    format: str = "markdown",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export Cost Estimation in Markdown or JSON format."""
    service = CostService(db)
    result = await service.export_cost_estimation(project_id, format)
    if format == "markdown":
        return Response(content=result, media_type="text/markdown")
    return result
