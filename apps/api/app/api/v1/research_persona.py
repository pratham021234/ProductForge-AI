import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import ProjectAccessContext, get_db, require_project_read
from app.services.persona_research_service import PersonaResearchService

router = APIRouter()


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_persona_analysis(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Get persona analysis for an authorized project."""
    service = PersonaResearchService(db)
    return await service.get_persona_analysis(ctx.project.id)
