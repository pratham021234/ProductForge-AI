import uuid
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class ArchitectureCreate(BaseModel):
    title: str = Field(..., max_length=255)
    version: str = Field(..., max_length=50)
    description: Optional[str] = None

class ArchitectureUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    version: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = None
    is_active: Optional[bool] = None

class ArchitectureResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    version: str
    description: Optional[str]
    is_active: bool
    created_by: Optional[uuid.UUID]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureListResponse(BaseModel):
    success: bool
    data: List[ArchitectureResponse]
    message: str

class ArchitectureSingleResponse(BaseModel):
    success: bool
    data: ArchitectureResponse
    message: str

class ArchitectureStackInput(BaseModel):
    industry: str
    project_type: str
    expected_users: str
    budget: str
    team_size: str
    product_description: Optional[str] = None
    ai_requirements: Optional[str] = None
    scale_requirements: Optional[str] = None
    compliance_requirements: Optional[str] = None

class ArchitectureStackResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    industry: str
    project_type: str
    expected_users: str
    budget: str
    team_size: str
    product_description: Optional[str] = None
    ai_requirements: Optional[str] = None
    scale_requirements: Optional[str] = None
    compliance_requirements: Optional[str] = None
    recommendation: Optional[Dict[str, Any]] = None
    confidence_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureStackSingleResponse(BaseModel):
    success: bool
    data: ArchitectureStackResponse
    message: str

# Schema Types
class ArchitectureSchemaInput(BaseModel):
    additional_requirements: Optional[str] = None

class ArchitectureSchemaResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    additional_requirements: Optional[str] = None
    schema_json: Dict[str, Any]
    sql_ddl: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureSchemaSingleResponse(BaseModel):
    success: bool
    data: ArchitectureSchemaResponse
    message: str

class ArchitectureSchemaUpdateInput(BaseModel):
    schema_json: Dict[str, Any]

# ER Diagram Types
class ArchitectureERDiagramResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    mermaid_code: str
    diagram_metadata: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureERDiagramSingleResponse(BaseModel):
    success: bool
    data: ArchitectureERDiagramResponse
    message: str

# API Spec Types
class ArchitectureApiSpecResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    openapi_version: str
    specification_json: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureApiSpecSingleResponse(BaseModel):
    success: bool
    data: ArchitectureApiSpecResponse
    message: str

# System Spec Types
class ArchitectureSystemSpecResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    architecture_json: Dict[str, Any]
    mermaid_code: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureSystemSpecSingleResponse(BaseModel):
    success: bool
    data: ArchitectureSystemSpecResponse
    message: str

# Infrastructure Types

class ArchitectureInfrastructureOverrideInput(BaseModel):
    category: str
    service: str
    reasoning: Optional[str] = None

class ArchitectureInfrastructureResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    project_id: uuid.UUID
    profile: str
    fit_score: int
    estimated_monthly_min: int
    estimated_monthly_max: int
    recommendation_data: Dict[str, Any]
    architecture_diagram: str
    deployment_plan: Dict[str, Any]
    security_recommendations: Dict[str, Any]
    scalability_strategy: Dict[str, Any]
    disaster_recovery: Dict[str, Any]
    user_overrides: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ArchitectureInfrastructureListResponse(BaseModel):
    success: bool
    data: List[ArchitectureInfrastructureResponse]
    message: str

class ArchitectureInfrastructureSingleResponse(BaseModel):
    success: bool
    data: ArchitectureInfrastructureResponse
    message: str

# Review Types

class ArchitectureReviewFindingResponse(BaseModel):
    id: uuid.UUID
    category: str
    severity: str
    title: str
    description: str
    impact: str
    recommendation_text: str
    effort: str
    status: str

    class Config:
        from_attributes = True

class ArchitectureReviewRecommendationResponse(BaseModel):
    id: uuid.UUID
    title: str
    description: str
    priority: str
    category: str
    estimated_effort: str

    class Config:
        from_attributes = True

class ArchitectureReviewResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    security_score: int
    scalability_score: int
    reliability_score: int
    performance_score: int
    infrastructure_score: int
    ai_safety_score: int
    overall_score: int
    confidence: str
    summary: str
    status: str
    created_at: datetime
    
    findings: List[ArchitectureReviewFindingResponse] = []
    recommendations: List[ArchitectureReviewRecommendationResponse] = []

    class Config:
        from_attributes = True

class ArchitectureReviewListResponse(BaseModel):
    success: bool
    data: List[ArchitectureReviewResponse]
    message: str

class ArchitectureReviewSingleResponse(BaseModel):
    success: bool
    data: ArchitectureReviewResponse
    message: str

# Report Types

class ArchitectureReportResponse(BaseModel):
    id: uuid.UUID
    architecture_id: uuid.UUID
    version: int
    title: str
    status: str
    json_content: dict
    markdown_content: str
    created_at: datetime

    class Config:
        from_attributes = True

class ArchitectureReportListResponse(BaseModel):
    success: bool
    data: List[ArchitectureReportResponse]
    message: str

class ArchitectureReportSingleResponse(BaseModel):
    success: bool
    data: ArchitectureReportResponse
    message: str
