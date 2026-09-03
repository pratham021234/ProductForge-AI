from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID

class ScoreMetricItem(BaseModel):
    key: str
    name: str
    score: int = Field(ge=0, le=100)
    max_score: int = 100
    percentage: int = Field(ge=0, le=100)
    severity: str # "optimal", "healthy", "moderate", "high", "critical"
    color: str    # "emerald", "indigo", "amber", "rose"
    confidence: float = Field(ge=0.0, le=1.0)
    description: str
    reasoning: str
    benchmark_comparison: str
    trend: str = "stable" # "up", "down", "stable"
    delta: Optional[str] = None

class ValidationScoreBreakdown(BaseModel):
    overall_validation_score: int = Field(ge=0, le=100)
    market_score: int = Field(ge=0, le=100)
    pain_score: int = Field(ge=0, le=100)
    competition_score: int = Field(ge=0, le=100)
    demand_score: int = Field(ge=0, le=100)
    risk_score: int = Field(ge=0, le=100)
    confidence_score: float = Field(ge=0.0, le=1.0)
    metrics: List[ScoreMetricItem] = []

class ValidationVersionItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    version_number: int
    created_at: datetime
    mode: str = "standard"
    validation_score: int
    market_score: int
    pain_score: int
    competition_score: int
    demand_score: int
    risk_score: int
    confidence_score: float
    change_summary: Optional[str] = None
    executive_summary: Optional[str] = None
    strengths: Optional[List[str]] = []
    risks: Optional[List[str]] = []
    suggestions: Optional[List[str]] = []
    inputs: Optional[Dict[str, Any]] = None

class ValidationComparisonResponse(BaseModel):
    source_version: ValidationVersionItem
    target_version: ValidationVersionItem
    score_deltas: Dict[str, int]
    new_insights: List[str] = []
    removed_insights: List[str] = []
    improved_metrics: List[str] = []
    regressed_metrics: List[str] = []
    summary: str

class TrendPoint(BaseModel):
    version: int
    date: str
    timestamp: datetime
    validation_score: int
    market_score: int
    pain_score: int
    demand_score: int
    risk_score: int
    confidence: float

class ValidationTrendsResponse(BaseModel):
    points: List[TrendPoint] = []
    score_improvement_percentage: float = 0.0
    risk_reduction_percentage: float = 0.0
    trend_direction: str = "improving" # "improving", "declining", "stable"
    total_versions: int = 1

class RegenerateValidationRequest(BaseModel):
    mode: str = "standard" # "quick", "standard", "deep"
    idea_title: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None
    customer_segment: Optional[str] = None
    problem_description: Optional[str] = None
    target_users: Optional[str] = None
    notes: Optional[str] = None

class PaginatedValidationVersionsResponse(BaseModel):
    items: List[ValidationVersionItem]
    total: int
    page: int
    size: int
    pages: int

class IdeaValidationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    validation_score: Optional[int] = None
    market_score: Optional[int] = None
    pain_score: Optional[int] = None
    competition_score: Optional[int] = None
    demand_score: Optional[int] = None
    risk_score: Optional[int] = None
    confidence_score: Optional[float] = 0.92
    current_version_number: int = 1
    executive_summary: Optional[str] = None
    strengths: Optional[List[str]] = []
    risks: Optional[List[str]] = []
    suggestions: Optional[List[str]] = []
    score_breakdown: Optional[ValidationScoreBreakdown] = None
    created_at: datetime
    updated_at: datetime

class IdeaValidationDetailResponse(IdeaValidationResponse):
    recent_versions: List[ValidationVersionItem] = []
    trends: Optional[ValidationTrendsResponse] = None
