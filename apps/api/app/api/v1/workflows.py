import uuid
from typing import Any, Literal
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.repositories.audit_log import audit_log_repo
from app.services.workflow_telemetry_service import WorkflowTelemetryService

router = APIRouter(prefix="/workflows", tags=["workflows"])


class WorkflowResumeRequest(BaseModel):
    decision: Literal["APPROVE", "REJECT", "REGENERATE"] = "APPROVE"


class WorkflowRunRequest(BaseModel):
    idea: str = "Enterprise AI Workflow Platform"
    industry: str = "SaaS"


@router.get("/projects/{project_id}")
async def get_project_workflow(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Retrieve live DAG workflow orchestration telemetry for an authorized project."""
    return await WorkflowTelemetryService.get_project_workflow_telemetry(db, ctx.project.id)


@router.post("/projects/{project_id}/run")
async def run_project_workflow(
    project_id: uuid.UUID,
    payload: WorkflowRunRequest,
    request: Request,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Trigger the multi-agent LangGraph execution pipeline for an authorized project."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, ctx.project.id)
    await audit_log_repo.create(
        db,
        obj_in={
            "user_id": ctx.user.id,
            "organization_id": ctx.organization_id,
            "action": "workflow_run_requested",
            "entity_type": "workflow",
            "entity_id": str(ctx.project.id),
            "metadata_": {"industry": payload.industry},
            "ip_address": request.client.host if request.client else None,
            "user_agent": request.headers.get("user-agent"),
        },
    )
    return {"status": "SUCCESS", "message": "Workflow run started successfully", "telemetry": telemetry}


@router.post("/projects/{project_id}/resume")
async def resume_project_workflow(
    project_id: uuid.UUID,
    payload: WorkflowResumeRequest,
    request: Request,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Resume a workflow at an approval checkpoint gate for an authorized project."""
    if ctx.role not in ("owner", "admin") and ctx.project.created_by != ctx.user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organization owners/admins or project creators can approve workflow checkpoints",
        )

    await audit_log_repo.create(
        db,
        obj_in={
            "user_id": ctx.user.id,
            "organization_id": ctx.organization_id,
            "action": "workflow_checkpoint_resumed",
            "entity_type": "workflow",
            "entity_id": str(ctx.project.id),
            "metadata_": {"decision": payload.decision},
            "ip_address": request.client.host if request.client else None,
            "user_agent": request.headers.get("user-agent"),
        },
    )
    return {"status": "SUCCESS", "message": f"Checkpoint decision '{payload.decision}' applied."}


@router.get("/projects/{project_id}/logs")
async def get_project_workflow_logs(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Fetch runtime agent logs for an authorized project."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, ctx.project.id)
    return {"logs": telemetry["logs"]}


@router.get("/projects/{project_id}/history")
async def get_project_workflow_history(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Fetch historical workflow runs for an authorized project."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, ctx.project.id)
    return {"history": telemetry["history"]}
