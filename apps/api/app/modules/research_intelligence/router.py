import uuid
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.research_intelligence.schemas import UnifiedDashboardResponse, DashboardGenerationResponse, ResearchInsightResponse
from app.modules.research_intelligence.services import research_insight_service

router = APIRouter(prefix="/research", tags=["Research Intelligence Dashboard"])

@router.get("/{project_id}/dashboard", response_model=UnifiedDashboardResponse)
def get_dashboard(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return research_insight_service.get_dashboard_data(db, project_id)

@router.post("/{project_id}/dashboard/generate", response_model=DashboardGenerationResponse)
async def generate_dashboard_insights(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    try:
        insights = await research_insight_service.generate_insights(db, project_id)
        return DashboardGenerationResponse(
            status="success", 
            message="Strategic insights generated successfully.", 
            insights=insights
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{project_id}/summary", response_model=ResearchInsightResponse)
def get_summary(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    data = research_insight_service.get_dashboard_data(db, project_id)
    if not data.insights:
        raise HTTPException(status_code=404, detail="Insights not found")
    return data.insights

@router.get("/{project_id}/recommendations")
def get_recommendations(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    data = research_insight_service.get_dashboard_data(db, project_id)
    if not data.insights or not data.insights.recommendations_json:
        raise HTTPException(status_code=404, detail="Recommendations not found")
    return data.insights.recommendations_json

@router.post("/{project_id}/export/pdf")
def export_pdf(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    pdf_bytes = research_insight_service.export_pdf(db, project_id)
    return Response(
        content=pdf_bytes, 
        media_type="application/pdf", 
        headers={"Content-Disposition": f"attachment; filename=project_{project_id}_research.pdf"}
    )

@router.post("/{project_id}/export/markdown")
def export_markdown(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    md_str = research_insight_service.export_markdown(db, project_id)
    return Response(
        content=md_str, 
        media_type="text/markdown", 
        headers={"Content-Disposition": f"attachment; filename=project_{project_id}_research.md"}
    )

@router.post("/{project_id}/export/json")
def export_json(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    json_str = research_insight_service.export_json(db, project_id)
    return Response(
        content=json_str, 
        media_type="application/json", 
        headers={"Content-Disposition": f"attachment; filename=project_{project_id}_research.json"}
    )
