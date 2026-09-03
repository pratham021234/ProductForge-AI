import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response, PlainTextResponse
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.module6_architecture.schemas import (
    ArchitectureCreate,
    ArchitectureUpdate,
    ArchitectureResponse,
    ArchitectureListResponse,
    ArchitectureSingleResponse,
    ArchitectureStackInput,
    ArchitectureStackSingleResponse,
    ArchitectureSchemaInput,
    ArchitectureSchemaUpdateInput,
    ArchitectureSchemaSingleResponse,
    ArchitectureERDiagramSingleResponse,
    ArchitectureApiSpecSingleResponse,
    ArchitectureSystemSpecSingleResponse,
    ArchitectureInfrastructureListResponse,
    ArchitectureInfrastructureSingleResponse,
    ArchitectureInfrastructureSingleResponse,
    ArchitectureInfrastructureOverrideInput,
    ArchitectureReviewListResponse,
    ArchitectureReviewSingleResponse,
    ArchitectureReportListResponse,
    ArchitectureReportSingleResponse
)
from app.modules.module6_architecture.services import architecture_service
from app.modules.module6_architecture.report_generator.json_generator import generate_json
from app.modules.module6_architecture.report_generator.pdf_generator import generate_pdf

router = APIRouter(tags=["Module 6: Architecture"])

@router.post("/projects/{project_id}/module6-architectures", response_model=ArchitectureSingleResponse)
def create_architecture(
    project_id: uuid.UUID,
    data: ArchitectureCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    arch = architecture_service.create(db, project_id, current_user.id, data)
    return ArchitectureSingleResponse(
        success=True,
        data=ArchitectureResponse.model_validate(arch),
        message="Architecture created successfully"
    )

@router.get("/projects/{project_id}/module6-architectures", response_model=ArchitectureListResponse)
def list_architectures(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    archs = architecture_service.list_project_architectures(db, project_id)
    return ArchitectureListResponse(
        success=True,
        data=[ArchitectureResponse.model_validate(a) for a in archs],
        message="Architectures retrieved successfully"
    )

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}", response_model=ArchitectureSingleResponse)
def get_architecture(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    arch = architecture_service.get(db, project_id, architecture_id)
    return ArchitectureSingleResponse(
        success=True,
        data=ArchitectureResponse.model_validate(arch),
        message="Architecture retrieved successfully"
    )

@router.put("/projects/{project_id}/module6-architectures/{architecture_id}", response_model=ArchitectureSingleResponse)
def update_architecture(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    data: ArchitectureUpdate,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    arch = architecture_service.update(db, project_id, architecture_id, data)
    return ArchitectureSingleResponse(
        success=True,
        data=ArchitectureResponse.model_validate(arch),
        message="Architecture updated successfully"
    )

@router.delete("/projects/{project_id}/module6-architectures/{architecture_id}", response_model=dict)
def delete_architecture(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    architecture_service.delete(db, project_id, architecture_id)
    return {"success": True, "message": "Architecture deleted successfully", "data": {}}

# Stack Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/stack", response_model=ArchitectureStackSingleResponse)
def get_architecture_stack(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    stack = architecture_service.get_stack(db, project_id, architecture_id)
    return ArchitectureStackSingleResponse(
        success=True,
        data=stack, # Pydantic will validate from ORM
        message="Tech stack recommendation retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/stack/generate", response_model=ArchitectureStackSingleResponse)
async def generate_architecture_stack(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    data: ArchitectureStackInput,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    stack = await architecture_service.generate_stack(db, project_id, architecture_id, data)
    return ArchitectureStackSingleResponse(
        success=True,
        data=stack,
        message="Tech stack recommendation generated successfully"
    )

# Database Schema Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/schema", response_model=ArchitectureSchemaSingleResponse)
def get_architecture_schema(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    db_schema = architecture_service.get_db_schema(db, project_id, architecture_id)
    return ArchitectureSchemaSingleResponse(
        success=True,
        data=db_schema,
        message="Database schema retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/schema/generate", response_model=ArchitectureSchemaSingleResponse)
async def generate_architecture_schema(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    data: ArchitectureSchemaInput,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    db_schema = await architecture_service.generate_db_schema(db, project_id, architecture_id, data)
    return ArchitectureSchemaSingleResponse(
        success=True,
        data=db_schema,
        message="Database schema generated successfully"
    )

@router.put("/projects/{project_id}/module6-architectures/{architecture_id}/schema", response_model=ArchitectureSchemaSingleResponse)
def update_architecture_schema(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    data: ArchitectureSchemaUpdateInput,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    db_schema = architecture_service.update_db_schema(db, project_id, architecture_id, data)
    return ArchitectureSchemaSingleResponse(
        success=True,
        data=db_schema,
        message="Database schema updated successfully"
    )

# ER Diagram Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/er-diagram", response_model=ArchitectureERDiagramSingleResponse)
def get_architecture_er_diagram(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    er_diagram = architecture_service.get_er_diagram(db, project_id, architecture_id)
    return ArchitectureERDiagramSingleResponse(
        success=True,
        data=er_diagram,
        message="ER Diagram retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/er-diagram/generate", response_model=ArchitectureERDiagramSingleResponse)
def generate_architecture_er_diagram(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    er_diagram = architecture_service.generate_er_diagram(db, project_id, architecture_id)
    return ArchitectureERDiagramSingleResponse(
        success=True,
        data=er_diagram,
        message="ER Diagram generated successfully"
    )

# API Specification Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/api-spec", response_model=ArchitectureApiSpecSingleResponse)
def get_architecture_api_spec(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    api_spec = architecture_service.get_api_spec(db, project_id, architecture_id)
    return ArchitectureApiSpecSingleResponse(
        success=True,
        data=api_spec,
        message="API Specification retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/api-spec/generate", response_model=ArchitectureApiSpecSingleResponse)
def generate_architecture_api_spec(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    api_spec = architecture_service.generate_api_spec(db, project_id, architecture_id)
    return ArchitectureApiSpecSingleResponse(
        success=True,
        data=api_spec,
        message="API Specification generated successfully"
    )

# System Architecture Specification Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/system-spec", response_model=ArchitectureSystemSpecSingleResponse)
def get_architecture_system_spec(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    system_spec = architecture_service.get_system_spec(db, project_id, architecture_id)
    return ArchitectureSystemSpecSingleResponse(
        success=True,
        data=system_spec,
        message="System Architecture retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/system-spec/generate", response_model=ArchitectureSystemSpecSingleResponse)
def generate_architecture_system_spec(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    system_spec = architecture_service.generate_system_spec(db, project_id, architecture_id)
    return ArchitectureSystemSpecSingleResponse(
        success=True,
        data=system_spec,
        message="System Architecture generated successfully"
    )

# Infrastructure Recommendation Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/infrastructure", response_model=ArchitectureInfrastructureListResponse)
def get_architecture_infrastructure(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    infra = architecture_service.get_infrastructure(db, project_id, architecture_id)
    return ArchitectureInfrastructureListResponse(
        success=True,
        data=infra,
        message="Infrastructure recommendations retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/infrastructure/generate", response_model=ArchitectureInfrastructureListResponse)
def generate_architecture_infrastructure(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    infra = architecture_service.generate_infrastructure(db, project_id, architecture_id)
    return ArchitectureInfrastructureListResponse(
        success=True,
        data=infra,
        message="Infrastructure recommendations generated successfully"
    )

@router.patch("/projects/{project_id}/module6-architectures/{architecture_id}/infrastructure/{profile}/override", response_model=ArchitectureInfrastructureSingleResponse)
def override_architecture_infrastructure(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    profile: str,
    data: ArchitectureInfrastructureOverrideInput,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    infra = architecture_service.override_infrastructure(db, project_id, architecture_id, profile, data)
    return ArchitectureInfrastructureSingleResponse(
        success=True,
        data=infra,
        message="Infrastructure override applied successfully"
    )

# Architecture Review Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reviews", response_model=ArchitectureReviewListResponse)
def get_architecture_reviews(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    reviews = architecture_service.get_reviews(db, project_id, architecture_id)
    return ArchitectureReviewListResponse(
        success=True,
        data=reviews,
        message="Architecture reviews retrieved successfully"
    )

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reviews/{review_id}", response_model=ArchitectureReviewSingleResponse)
def get_architecture_review(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    review_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    review = architecture_service.get_review(db, project_id, architecture_id, review_id)
    return ArchitectureReviewSingleResponse(
        success=True,
        data=review,
        message="Architecture review retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/reviews/generate", response_model=ArchitectureReviewSingleResponse)
def generate_architecture_review(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    review = architecture_service.generate_review(db, project_id, architecture_id)
    return ArchitectureReviewSingleResponse(
        success=True,
        data=review,
        message="Architecture review generated successfully"
    )

# Architecture Report Endpoints

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reports", response_model=ArchitectureReportListResponse)
def get_architecture_reports(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    reports = architecture_service.get_reports(db, project_id, architecture_id)
    return ArchitectureReportListResponse(
        success=True,
        data=reports,
        message="Architecture reports retrieved successfully"
    )

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reports/{report_id}", response_model=ArchitectureReportSingleResponse)
def get_architecture_report(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    report = architecture_service.get_report(db, project_id, architecture_id, report_id)
    return ArchitectureReportSingleResponse(
        success=True,
        data=report,
        message="Architecture report retrieved successfully"
    )

@router.post("/projects/{project_id}/module6-architectures/{architecture_id}/reports/generate", response_model=ArchitectureReportSingleResponse)
def generate_architecture_report(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    report = architecture_service.generate_report(db, project_id, architecture_id)
    return ArchitectureReportSingleResponse(
        success=True,
        data=report,
        message="Architecture blueprint generated successfully"
    )

# Exports

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reports/{report_id}/markdown")
def export_architecture_report_markdown(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    report = architecture_service.get_report(db, project_id, architecture_id, report_id)
    return PlainTextResponse(content=report.markdown_content, media_type="text/markdown")

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reports/{report_id}/json")
def export_architecture_report_json(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    report = architecture_service.get_report(db, project_id, architecture_id, report_id)
    json_str = generate_json(report.json_content)
    return Response(content=json_str, media_type="application/json")

@router.get("/projects/{project_id}/module6-architectures/{architecture_id}/reports/{report_id}/pdf")
def export_architecture_report_pdf(
    project_id: uuid.UUID,
    architecture_id: uuid.UUID,
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    report = architecture_service.get_report(db, project_id, architecture_id, report_id)
    pdf_bytes = generate_pdf(report.json_content)
    # Return as HTML disguised as print-ready doc to bypass OS deps, or raw PDF if available.
    # The pdf_generator currently returns printable HTML bytes.
    return Response(content=pdf_bytes, media_type="text/html")
