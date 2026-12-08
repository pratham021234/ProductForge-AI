from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import ProjectAccessContext, get_db, require_project_write
from app.ml.schemas.prediction import PredictionResponse
from app.ml.services.integration_service import IntegrationService

router = APIRouter()


@router.post("/integrate/{project_id}", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
async def run_integrated_prediction(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    """Run integrated ML prediction using research from an authorized project."""
    try:
        return await IntegrationService.run_integrated_prediction(
            db=db,
            project_id=ctx.project.id,
            user_id=ctx.user.id,
            organization_id=ctx.organization_id,
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Integrated prediction execution failed")
