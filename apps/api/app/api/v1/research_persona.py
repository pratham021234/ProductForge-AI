import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_user
from app.services.persona_research_service import PersonaResearchService
from app.models.user import User

router = APIRouter()

@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_persona_analysis(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get persona analysis for a specific project.
    """
    service = PersonaResearchService(db)
    return await service.get_persona_analysis(project_id)
