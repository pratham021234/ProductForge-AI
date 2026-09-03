from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime
import uuid

class JTBDJob(BaseModel):
    job: str
    importance_score: Optional[int] = Field(None, ge=1, le=10)
    impact_score: Optional[int] = Field(None, ge=1, le=10)
    relevance_score: Optional[int] = Field(None, ge=1, le=10)

class JTBDPainPoint(BaseModel):
    point: str
    severity: Optional[int] = Field(None, ge=1, le=10)

class JTBDOutcome(BaseModel):
    outcome: str
    priority: Optional[int] = Field(None, ge=1, le=10)

class JTBDOpportunity(BaseModel):
    insight: str
    potential: Optional[str] = None

class JTBDRecommendation(BaseModel):
    action: str
    impact: Optional[str] = None

class JTBDAlternative(BaseModel):
    name: str
    shortcoming: Optional[str] = None

class JTBDReportBase(BaseModel):
    functional_jobs: List[Any] = []
    emotional_jobs: List[Any] = []
    social_jobs: List[Any] = []
    pain_points: List[Any] = []
    desired_outcomes: List[Any] = []
    alternatives: List[Any] = []
    opportunities: List[Any] = []
    recommendations: List[Any] = []
    summary: Optional[str] = None

class JTBDReportCreate(JTBDReportBase):
    pass

class JTBDReportUpdate(JTBDReportBase):
    pass

class JTBDReportResponse(JTBDReportBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_by: Optional[uuid.UUID]
    generated_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class JTBDGenerationResponse(BaseModel):
    status: str
    message: str
    report: Optional[JTBDReportResponse] = None
