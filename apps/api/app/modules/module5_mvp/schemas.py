import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime

class Module5FeaturePriorityResponse(BaseModel):
    id: uuid.UUID
    feature_candidate_id: uuid.UUID
    rice_score: Optional[float] = None
    ice_score: Optional[float] = None
    moscow_category: Optional[str] = None
    priority_rank: Optional[int] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True

class Module5FeatureCandidateResponse(BaseModel):
    id: uuid.UUID
    mvp_plan_id: uuid.UUID
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    source: Optional[str] = None
    priority: Optional[Module5FeaturePriorityResponse] = None

    class Config:
        from_attributes = True

class Module5MVPPlanResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    description: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    
    feature_candidates: List[Module5FeatureCandidateResponse] = []

    class Config:
        from_attributes = True

class Module5MVPPlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
