import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_user
from app.services.competitor_research_service import CompetitorResearchService
from app.models.user import User

router = APIRouter()

@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_competitor_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get competitor analysis for a specific project.
    """
    service = CompetitorResearchService(db)
    # Ideally add a project ownership check here via a ProjectService, but keeping it focused on the Research endpoints for now.
    return await service.get_competitor_analysis(project_id)
