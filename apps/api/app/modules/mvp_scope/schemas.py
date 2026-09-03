import uuid
from typing import List, Optional, Any, Dict
from pydantic import BaseModel
from datetime import datetime

class ScopeFeatureDecisionBase(BaseModel):
    decision: str
    reason: str
    priority_score: int

class ScopeFeatureDecisionUpdate(BaseModel):
    decision: str

class ScopeFeatureDecisionResponse(ScopeFeatureDecisionBase):
    id: uuid.UUID
    scope_id: uuid.UUID
    feature_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    
    # Nested data for frontend convenience
    feature_name: Optional[str] = None
    rice_score: Optional[float] = None
    ice_score: Optional[float] = None
    moscow_category: Optional[str] = None
    complexity: Optional[str] = None

    class Config:
        from_attributes = True

class MVPScopeResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    generated_at: Optional[str] = None
    insights: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime
    
    decisions: List[ScopeFeatureDecisionResponse] = []
    
    # Formatted for the frontend columns
    build_now: List[ScopeFeatureDecisionResponse] = []
    build_later: List[ScopeFeatureDecisionResponse] = []
    dont_build: List[ScopeFeatureDecisionResponse] = []

    class Config:
        from_attributes = True

# Agent Output Schemas
class AgentFeatureDecision(BaseModel):
    feature_id: str
    decision: str
    reason: str

class AgentScopeOutput(BaseModel):
    feature_decisions: List[AgentFeatureDecision] = []
    insights: Dict[str, Any] = {}
