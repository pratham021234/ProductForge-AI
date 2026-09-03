from uuid import UUID
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.dependencies.rbac import get_membership
from app.schemas.dashboard import (
    DashboardResponse,
    ProjectHealthScore,
    ModulesProgressSummary,
    WorkflowTrackingResponse,
    AIInsightItem,
    PaginatedActivityResponse,
    InsightDismissRequest,
    QuickActionRequest,
    QuickActionResponse,
)
from app.models.user import User
from app.services.dashboard import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/overview", response_model=DashboardResponse)
async def get_dashboard_overview(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Enforce RBAC
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    return await dashboard_service.get_overview(db, organization_id=organization_id, project_id=project_id)

@router.get("/health-score", response_model=ProjectHealthScore)
async def get_health_score(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    overview = await dashboard_service.get_overview(db, organization_id=organization_id, project_id=project_id)
    return overview.health_score

@router.get("/modules-progress", response_model=ModulesProgressSummary)
async def get_modules_progress(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    overview = await dashboard_service.get_overview(db, organization_id=organization_id, project_id=project_id)
    return overview.modules_progress

@router.get("/workflow", response_model=WorkflowTrackingResponse)
async def get_workflow_tracking(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    overview = await dashboard_service.get_overview(db, organization_id=organization_id, project_id=project_id)
    return overview.workflow_tracking

@router.get("/activities", response_model=PaginatedActivityResponse)
async def get_dashboard_activities(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    category: Optional[str] = Query("all"),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    return await dashboard_service.get_activities(
        db,
        organization_id=organization_id,
        project_id=project_id,
        category=category,
        page=page,
        size=size
    )

@router.get("/insights", response_model=List[AIInsightItem])
async def get_ai_insights(
    organization_id: UUID = Query(...),
    project_id: Optional[UUID] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    overview = await dashboard_service.get_overview(db, organization_id=organization_id, project_id=project_id)
    return overview.ai_insights

@router.post("/insights/dismiss", status_code=status.HTTP_200_OK)
async def dismiss_ai_insight(
    data: InsightDismissRequest,
    organization_id: UUID = Query(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    return {"success": True, "message": f"Insight {data.insight_id} dismissed."}

@router.post("/quick-action", response_model=QuickActionResponse)
async def trigger_quick_action(
    data: QuickActionRequest,
    organization_id: UUID = Query(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await get_membership(organization_id=organization_id, current_user=current_user, db=db)
    
    p_id = str(data.project_id) if data.project_id else "new"
    action_map = {
        "create_project": ("/dashboard/projects/new", "Navigating to project creator"),
        "run_validation": (f"/dashboard/projects/{p_id}/validation", "Initiating Idea Validation workflow"),
        "generate_personas": (f"/dashboard/projects/{p_id}/research", "Initiating Customer Research & Personas"),
        "generate_mvp": (f"/dashboard/projects/{p_id}/mvp", "Opening MVP Scope & Prioritization"),
        "generate_roadmap": (f"/dashboard/projects/{p_id}/module5-visualization", "Opening Roadmap Visualization Engine"),
        "generate_architecture": (f"/dashboard/projects/{p_id}/architecture", "Opening Architecture Agent"),
        "generate_cost": (f"/dashboard/projects/{p_id}/reports", "Opening Cost & Financial Forecasting"),
        "run_prediction": (f"/dashboard/projects/{p_id}", "Evaluating ML Startup Success Prediction"),
        "generate_report": (f"/dashboard/projects/{p_id}/reports", "Opening Executive Report Dossier"),
    }
    
    route_info = action_map.get(data.action_type, (f"/dashboard/projects/{p_id}", "Action triggered successfully"))
    return QuickActionResponse(
        success=True,
        message=route_info[1],
        redirect_url=route_info[0]
    )
