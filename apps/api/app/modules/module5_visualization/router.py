import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.modules.module5_visualization.schemas import Module5VisualizationResponse
from app.modules.module5_visualization.service import module5_visualization_service

router = APIRouter(tags=["Module 5 MVP Visualization"])

@router.get("/projects/{project_id}/module5-visualization", response_model=Module5VisualizationResponse)
async def get_visualization_data(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await module5_visualization_service.get_visualization_data(db, project_id)
