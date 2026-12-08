from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.modules.customer_research.schemas import (
    CustomerResearchResponse,
    CustomerResearchUpdate,
    PersonaCreate,
    PersonaUpdate,
    PersonaResponse,
    PersonaGenerateResponse,
    PersonaComparisonResponse,
    JTBDCreate,
    JTBDResponse,
    UserJourneyCreate,
    UserJourneyResponse,
    CustomerICPUpdate,
    CustomerICPResponse,
    CustomerICPHistoryResponse,
)
from app.modules.customer_research.service import customer_research_service

router = APIRouter(prefix="/projects/{project_id}/customer-research", tags=["customer-research"])


# ---------------------------------------------------------------------------
# Research workspace
# ---------------------------------------------------------------------------

@router.post(
    "",
    response_model=CustomerResearchResponse,
    status_code=status.HTTP_200_OK,
    summary="Initialize or return the customer research workspace for a project",
)
async def initialize_research(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.initialize_research(
        db, project_id=ctx.project.id, current_user_id=ctx.user.id
    )


@router.get(
    "",
    response_model=CustomerResearchResponse,
    summary="Get the customer research workspace (with all child records)",
)
async def get_research(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.get_research(db, project_id=ctx.project.id)


@router.patch(
    "",
    response_model=CustomerResearchResponse,
    summary="Update the research workspace (status, summary, target_customer)",
)
async def update_research(
    project_id: UUID,
    payload: CustomerResearchUpdate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.update_research(
        db, project_id=ctx.project.id, payload=payload
    )


# ---------------------------------------------------------------------------
# AI Persona Generation (Phase 3.2)
# ---------------------------------------------------------------------------

@router.post(
    "/personas/generate",
    response_model=PersonaGenerateResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate AI personas for a project (primary, secondary, decision_maker)",
)
async def generate_personas(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.generate_personas(
        db, project_id=ctx.project.id, current_user_id=ctx.user.id
    )


@router.get(
    "/personas",
    response_model=PersonaGenerateResponse,
    summary="Get AI-generated personas for a project",
)
async def get_ai_personas(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.get_ai_personas(db, project_id=ctx.project.id)


# ---------------------------------------------------------------------------
# Personas (manual CRUD & workflows)
# ---------------------------------------------------------------------------

@router.post(
    "/personas",
    response_model=PersonaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a persona to the research workspace",
)
async def add_persona(
    project_id: UUID,
    payload: PersonaCreate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.add_persona(db, project_id=ctx.project.id, payload=payload)


@router.put(
    "/personas/{persona_id}",
    response_model=PersonaResponse,
    summary="Update a persona's attributes",
)
async def update_persona(
    project_id: UUID,
    persona_id: UUID,
    payload: PersonaUpdate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.update_persona(
        db, project_id=ctx.project.id, persona_id=persona_id, payload=payload
    )


@router.post(
    "/personas/{persona_id}/duplicate",
    response_model=PersonaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Duplicate an existing persona",
)
async def duplicate_persona(
    project_id: UUID,
    persona_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.duplicate_persona(
        db, project_id=ctx.project.id, persona_id=persona_id
    )


@router.delete(
    "/personas/{persona_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a persona",
)
async def delete_persona(
    project_id: UUID,
    persona_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    await customer_research_service.delete_persona(db, project_id=ctx.project.id, persona_id=persona_id)


# ---------------------------------------------------------------------------
# Persona Comparison
# ---------------------------------------------------------------------------

@router.get(
    "/compare",
    response_model=PersonaComparisonResponse,
    summary="Compare 2 or more personas side-by-side with radar charts and AI recommendations",
)
async def compare_personas(
    project_id: UUID,
    persona_ids: Optional[List[UUID]] = Query(None),
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.compare_personas(
        db, project_id=ctx.project.id, persona_ids=persona_ids
    )


# ---------------------------------------------------------------------------
# JTBD
# ---------------------------------------------------------------------------

@router.post(
    "/jtbd",
    response_model=JTBDResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a Job-To-Be-Done to the research workspace",
)
async def add_jtbd(
    project_id: UUID,
    payload: JTBDCreate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.add_jtbd(db, project_id=ctx.project.id, payload=payload)


@router.delete(
    "/jtbd/{jtbd_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a JTBD",
)
async def delete_jtbd(
    project_id: UUID,
    jtbd_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    await customer_research_service.delete_jtbd(db, project_id=ctx.project.id, jtbd_id=jtbd_id)


# ---------------------------------------------------------------------------
# User Journeys
# ---------------------------------------------------------------------------

@router.post(
    "/journeys",
    response_model=UserJourneyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a user journey stage",
)
async def add_user_journey(
    project_id: UUID,
    payload: UserJourneyCreate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.add_user_journey(db, project_id=ctx.project.id, payload=payload)


@router.delete(
    "/journeys/{journey_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a user journey stage",
)
async def delete_user_journey(
    project_id: UUID,
    journey_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    await customer_research_service.delete_user_journey(
        db, project_id=ctx.project.id, journey_id=journey_id
    )


# ---------------------------------------------------------------------------
# ICP (Ideal Customer Profile) - Phase 3.3
# ---------------------------------------------------------------------------

@router.post("/icp/generate", response_model=CustomerICPResponse)
async def generate_icp(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.generate_icp(db, project_id=ctx.project.id, current_user_id=ctx.user.id)

@router.get("/icp", response_model=CustomerICPResponse)
async def get_latest_icp(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.get_latest_icp(db, project_id=ctx.project.id)

@router.get("/icp/history", response_model=List[CustomerICPHistoryResponse])
async def get_icp_history(
    project_id: UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.get_icp_history(db, project_id=ctx.project.id)

@router.get("/icp/{version}", response_model=CustomerICPResponse)
async def get_icp_by_version(
    project_id: UUID,
    version: int,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.get_icp_by_version(db, project_id=ctx.project.id, version=version)

@router.put("/icp", response_model=CustomerICPResponse)
async def update_latest_icp(
    project_id: UUID,
    payload: CustomerICPUpdate,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    return await customer_research_service.update_icp(db, project_id=ctx.project.id, payload=payload)
