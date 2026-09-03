import uuid
from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.jtbd.schemas import JTBDReportResponse, JTBDReportUpdate, JTBDGenerationResponse
from app.modules.jtbd.services import jtbd_service

router = APIRouter(prefix="/projects/{project_id}/jtbd", tags=["JTBD Reports"])

@router.post("/generate", response_model=JTBDGenerationResponse)
async def generate_jtbd_report(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    try:
        report = await jtbd_service.generate_report(db, project_id, current_user.id)
        return JTBDGenerationResponse(status="success", message="JTBD report generated successfully.", report=report)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("", response_model=JTBDReportResponse)
def get_jtbd_report(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    report = jtbd_service.get_report(db, project_id)
    if not report:
        raise HTTPException(status_code=404, detail="JTBD report not found")
    return report

@router.put("", response_model=JTBDReportResponse)
def update_jtbd_report(
    project_id: uuid.UUID,
    report_in: JTBDReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    report = jtbd_service.update_report(db, project_id, report_in)
    if not report:
        raise HTTPException(status_code=404, detail="JTBD report not found")
    return report

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_jtbd_report(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    success = jtbd_service.delete_report(db, project_id)
    if not success:
        raise HTTPException(status_code=404, detail="JTBD report not found")
    return None

@router.get("/history", response_model=List[JTBDReportResponse])
def get_jtbd_history(
    project_id: uuid.UUID,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return jtbd_service.get_history(db, project_id, limit)
