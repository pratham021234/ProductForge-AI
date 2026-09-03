from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.agents.state.constants import WorkflowStatus

class IdeaState(BaseModel):
    model_config = ConfigDict(extra="allow")
    idea: str = ""
    title: Optional[str] = None
    problem: Optional[str] = None
    target_audience: Optional[str] = None
    context: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None
    segment: Optional[str] = None

class ValidationState(BaseModel):
    model_config = ConfigDict(extra="allow")
    is_valid: Optional[bool] = True
    score: Optional[int] = None
    pain_score: Optional[int] = None
    market_score: Optional[int] = None
    risk_score: Optional[int] = None
    validation_score: Optional[int] = None
    executive_summary: Optional[str] = None
    strengths: List[str] = Field(default_factory=list)
    risks: List[str] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class CompetitorState(BaseModel):
    model_config = ConfigDict(extra="allow")
    competitors: List[Dict[str, Any]] = Field(default_factory=list)
    pricing_analysis: Optional[Dict[str, Any]] = None
    feature_matrix: List[Dict[str, Any]] = Field(default_factory=list)
    market_gaps: List[Dict[str, Any]] = Field(default_factory=list)
    recommended_strategy: Optional[str] = None
    completed_at: Optional[datetime] = None

class PersonaState(BaseModel):
    model_config = ConfigDict(extra="allow")
    personas: List[Dict[str, Any]] = Field(default_factory=list)
    icp: Optional[Dict[str, Any]] = None
    jtbd: List[Dict[str, Any]] = Field(default_factory=list)
    user_journey: List[Dict[str, Any]] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class MVPState(BaseModel):
    model_config = ConfigDict(extra="allow")
    core_features: List[Dict[str, Any]] = Field(default_factory=list)
    out_of_scope: List[str] = Field(default_factory=list)
    user_flows: List[Dict[str, Any]] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class RoadmapState(BaseModel):
    model_config = ConfigDict(extra="allow")
    phases: List[Dict[str, Any]] = Field(default_factory=list)
    milestones: List[str] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class ArchitectureState(BaseModel):
    model_config = ConfigDict(extra="allow")
    frontend: Optional[str] = None
    backend: Optional[str] = None
    database: Optional[str] = None
    infrastructure: Optional[str] = None
    diagram: Optional[str] = None
    completed_at: Optional[datetime] = None

class CostState(BaseModel):
    model_config = ConfigDict(extra="allow")
    development_cost: Optional[float] = None
    monthly_operating_cost: Optional[float] = None
    breakdown: List[Dict[str, Any]] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class PredictionState(BaseModel):
    model_config = ConfigDict(extra="allow")
    success_probability: Optional[float] = None
    risk_factors: List[str] = Field(default_factory=list)
    completed_at: Optional[datetime] = None

class MetadataState(BaseModel):
    model_config = ConfigDict(extra="allow")
    project_id: str
    organization_id: Optional[str] = None
    workflow_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    created_by: Optional[str] = None
    version: int = 1
    status: WorkflowStatus = WorkflowStatus.DRAFT

class ExecutionState(BaseModel):
    model_config = ConfigDict(extra="allow")
    current_agent: Optional[str] = None
    completed_agents: List[str] = Field(default_factory=list)
    failed_agents: List[str] = Field(default_factory=list)
    pending_agents: List[str] = Field(default_factory=list)
    workflow_started_at: Optional[datetime] = None
    workflow_completed_at: Optional[datetime] = None
    total_execution_time: float = 0.0
    retry_count: int = 0
    last_error: Optional[str] = None
    agent_logs: List[Dict[str, Any]] = Field(default_factory=list)
