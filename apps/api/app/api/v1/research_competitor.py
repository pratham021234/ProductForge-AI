import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import ProjectAccessContext, get_db, require_project_read
from app.services.competitor_research_service import CompetitorResearchService

router = APIRouter()


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_competitor_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Get competitor analysis for an authorized project."""
    service = CompetitorResearchService(db)
    return await service.get_competitor_analysis(ctx.project.id)
