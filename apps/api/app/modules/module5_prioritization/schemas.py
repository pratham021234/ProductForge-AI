import uuid
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class Module5FeaturePriorityBase(BaseModel):
    rice_reach: float
    rice_impact: float
    rice_confidence: float
    rice_effort: float
    rice_score: float
    ice_impact: float
    ice_confidence: float
    ice_ease: float
    ice_score: float
    moscow_category: str
    priority_rank: int
    ai_reasoning: Optional[str] = None

class Module5FeaturePriorityResponse(Module5FeaturePriorityBase):
    id: uuid.UUID
    project_id: uuid.UUID
    feature_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Module5PriorityRunResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    total_features: int
    generated_by: Optional[str] = None
    completed_at: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Module5PriorityUpdate(BaseModel):
    rice_reach: Optional[float] = None
    rice_impact: Optional[float] = None
    rice_confidence: Optional[float] = None
    rice_effort: Optional[float] = None
    ice_impact: Optional[float] = None
    ice_confidence: Optional[float] = None
    ice_ease: Optional[float] = None
    moscow_category: Optional[str] = None

# Agent output schema
class AgentFeaturePriorityResult(BaseModel):
    feature_name: str
    rice_reach: float
    rice_impact: float
    rice_confidence: float
    rice_effort: float
    ice_impact: float
    ice_confidence: float
    ice_ease: float
    moscow_category: str
    ai_reasoning: str

class AgentPrioritizationOutput(BaseModel):
    priorities: List[AgentFeaturePriorityResult]
