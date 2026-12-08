import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import ProjectAccessContext, get_db, require_project_read
from app.modules.module5_visualization.schemas import Module5VisualizationResponse
from app.modules.module5_visualization.service import module5_visualization_service

router = APIRouter(tags=["Module 5 MVP Visualization"])


@router.get("/projects/{project_id}/module5-visualization", response_model=Module5VisualizationResponse)
async def get_visualization_data(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await module5_visualization_service.get_visualization_data(db, ctx.project.id)
