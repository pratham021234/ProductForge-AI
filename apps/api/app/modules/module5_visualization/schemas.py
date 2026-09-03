import uuid
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field

class VisFeature(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str] = None
    priority_score: int = 0
    rice_score: float = 0.0
    rice_impact: float = 0.0
    rice_effort: float = 0.0
    rice_confidence: float = 0.0
    rice_reach: float = 0.0
    ice_impact: float = 0.0
    ice_confidence: float = 0.0
    ice_ease: float = 0.0
    ice_score: float = 0.0
    moscow_category: str = "Must Have"
    ai_reasoning: Optional[str] = None
    scope_category: Optional[str] = "BUILD_NOW"
    sprint_assignment: Optional[str] = "Sprint 1"
    
    # Dependencies & Execution Metrics
    dependencies: List[str] = Field(default_factory=list)
    blocks: List[str] = Field(default_factory=list)
    status: str = "Ready"  # Ready | In Progress | Blocked | Completed
    complexity: str = "Medium"  # Low | Medium | High
    estimated_days: int = 5
    estimated_cost: float = 2500.0

    model_config = ConfigDict(from_attributes=True)

class VisMetrics(BaseModel):
    total_features: int = 0
    must_have_count: int = 0
    should_have_count: int = 0
    could_have_count: int = 0
    wont_have_count: int = 0
    average_priority_score: float = 0.0
    estimated_timeline: str = "6-8 Weeks"
    estimated_cost: str = "$42,000"
    mvp_readiness_score: int = 88
    dependency_risk_score: str = "Low"  # Low | Medium | High

    model_config = ConfigDict(from_attributes=True)

class Module5VisualizationResponse(BaseModel):
    project_id: uuid.UUID
    metrics: VisMetrics
    features: List[VisFeature]

    model_config = ConfigDict(from_attributes=True)
