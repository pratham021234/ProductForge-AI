import uuid
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class FeaturePrioritizationBase(BaseModel):
    reach_score: int
    impact_score: int
    confidence_score: int
    effort_score: int
    ease_score: int
    rice_score: float
    ice_score: float
    moscow_category: str
    priority_rank: int

class FeaturePrioritizationCreate(FeaturePrioritizationBase):
    project_id: uuid.UUID
    feature_id: uuid.UUID

class FeaturePrioritizationUpdate(BaseModel):
    reach_score: Optional[int] = None
    impact_score: Optional[int] = None
    confidence_score: Optional[int] = None
    effort_score: Optional[int] = None
    ease_score: Optional[int] = None
    moscow_category: Optional[str] = None
    # rice_score, ice_score and rank are calculated server-side mostly, but allowing overrides if strictly needed
    rice_score: Optional[float] = None
    ice_score: Optional[float] = None
    priority_rank: Optional[int] = None

class FeaturePrioritizationResponse(FeaturePrioritizationBase):
    id: uuid.UUID
    project_id: uuid.UUID
    feature_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    
    # Optional nested feature info for convenience in UI
    feature_name: Optional[str] = None

    class Config:
        from_attributes = True

# Agent Output Schema
class PrioritizationAgentOutput(BaseModel):
    reach_score: int
    impact_score: int
    confidence_score: int
    effort_score: int
    ease_score: int
    moscow_category: str
    reasoning: str # The agent explains why it gave these scores
