from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.db.session import get_db
from app.ml.services.integration_service import IntegrationService
from app.ml.schemas.prediction import PredictionResponse
from app.core.security import get_current_user

router = APIRouter()

@router.post("/integrate/{project_id}", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
async def run_integrated_prediction(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Orchestrates the entire prediction pipeline by automatically gathering research 
    from Idea Validation, Competitor Intelligence, and Customer Research modules.
    Extracts structured features and runs the ML model and Explainability engine.
    """
    if not current_user.organization_id:
        raise HTTPException(status_code=403, detail="User does not belong to an organization.")
        
    try:
        return await IntegrationService.run_integrated_prediction(
            db=db,
            project_id=project_id,
            user_id=current_user.id,
            organization_id=current_user.organization_id
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
