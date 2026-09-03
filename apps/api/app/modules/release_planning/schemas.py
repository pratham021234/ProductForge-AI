import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime

# --- Release Features ---
class ReleaseFeatureResponse(BaseModel):
    id: uuid.UUID
    release_id: uuid.UUID
    feature_id: uuid.UUID
    priority_score: int
    estimated_effort: Optional[str] = None
    sequence: int
    
    # Nested info
    feature_name: Optional[str] = None

    class Config:
        from_attributes = True

# --- Milestones ---
class MilestoneResponse(BaseModel):
    id: uuid.UUID
    release_id: uuid.UUID
    title: str
    description: Optional[str] = None
    target_date: Optional[str] = None
    status: str

    class Config:
        from_attributes = True

# --- Sprints ---
class SprintResponse(BaseModel):
    id: uuid.UUID
    release_id: uuid.UUID
    sprint_number: int
    title: str
    duration_weeks: int
    objective: Optional[str] = None

    class Config:
        from_attributes = True

# --- Releases ---
class ReleaseResponse(BaseModel):
    id: uuid.UUID
    release_plan_id: uuid.UUID
    version: str
    name: str
    goal: Optional[str] = None
    start_date: Optional[str] = None
    target_date: Optional[str] = None
    status: str
    
    features: List[ReleaseFeatureResponse] = []
    milestones: List[MilestoneResponse] = []
    sprints: List[SprintResponse] = []

    class Config:
        from_attributes = True

# --- Release Plan ---
class ReleasePlanResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    title: str
    description: Optional[str] = None
    planning_method: str
    created_at: datetime
    updated_at: datetime
    
    releases: List[ReleaseResponse] = []

    class Config:
        from_attributes = True

# --- AI Input/Output Schemas ---
class AgentFeatureList(BaseModel):
    feature_id: str
    name: str
    score: int
    effort: str
    moscow: str
    scope_decision: str

class AgentSprintAllocation(BaseModel):
    sprint_number: int
    title: str
    objective: str
    duration_weeks: int

class AgentMilestoneAllocation(BaseModel):
    title: str
    description: str

class AgentReleaseOutput(BaseModel):
    version: str
    name: str
    goal: str
    feature_ids: List[str]
    sprints: List[AgentSprintAllocation]
    milestones: List[AgentMilestoneAllocation]

class AgentReleasePlanOutput(BaseModel):
    releases: List[AgentReleaseOutput]
