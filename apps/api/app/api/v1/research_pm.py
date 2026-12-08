import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import ProjectAccessContext, get_db, require_project_read
from app.services.pm_service import PMService
from app.schemas.pm import MVPPlanResponse

router = APIRouter()


@router.get("/{project_id}", response_model=MVPPlanResponse)
async def get_pm_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Get full Product Manager analysis for an authorized project."""
    service = PMService(db)
    return await service.get_mvp_plan(ctx.project.id)
