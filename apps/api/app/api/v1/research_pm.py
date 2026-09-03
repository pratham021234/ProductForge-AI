import uuid
from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_user
from app.services.pm_service import PMService
from app.models.user import User
from app.schemas.pm import MVPPlanResponse

router = APIRouter()

@router.get("/{project_id}", response_model=MVPPlanResponse)
async def get_pm_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get full Product Manager analysis (MVP Plan, Features, RICE, Strategy) for a project.
    """
    service = PMService(db)
    return await service.get_mvp_plan(project_id)
