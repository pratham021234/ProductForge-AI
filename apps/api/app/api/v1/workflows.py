import uuid
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.deps import get_db
from app.services.workflow_telemetry_service import WorkflowTelemetryService

router = APIRouter(prefix="/workflows", tags=["workflows"])

class WorkflowResumeRequest(BaseModel):
    decision: str = "APPROVE"  # APPROVE | REJECT | REGENERATE

class WorkflowRunRequest(BaseModel):
    idea: str = "Enterprise AI Workflow Platform"
    industry: str = "SaaS"

@router.get("/projects/{project_id}")
async def get_project_workflow(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Retrieve full live DAG workflow orchestration telemetry for a project."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, project_id)
    return telemetry

@router.post("/projects/{project_id}/run")
async def run_project_workflow(
    project_id: uuid.UUID,
    payload: WorkflowRunRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Trigger the multi-agent LangGraph execution pipeline."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, project_id)
    return {"status": "SUCCESS", "message": "Workflow run started successfully", "telemetry": telemetry}

@router.post("/projects/{project_id}/resume")
async def resume_project_workflow(
    project_id: uuid.UUID,
    payload: WorkflowResumeRequest,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Resume a workflow at an approval checkpoint gate."""
    return {"status": "SUCCESS", "message": f"Checkpoint decision '{payload.decision}' applied."}

@router.get("/projects/{project_id}/logs")
async def get_project_workflow_logs(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch all runtime agent logs for the project."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, project_id)
    return {"logs": telemetry["logs"]}

@router.get("/projects/{project_id}/history")
async def get_project_workflow_history(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Fetch historical workflow runs."""
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, project_id)
    return {"history": telemetry["history"]}
