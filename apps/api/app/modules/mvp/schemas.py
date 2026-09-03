import uuid
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

# --- Feature Schemas ---
class FeatureBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: Optional[str] = None
    priority: str = Field(default="medium")
    estimated_effort: Optional[str] = None
    notes: Optional[str] = None
    display_order: int = 0

class FeatureCreate(FeatureBase):
    pass

class FeatureUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    estimated_effort: Optional[str] = None
    notes: Optional[str] = None
    display_order: Optional[int] = None
    feature_group_id: Optional[uuid.UUID] = None # Allow moving between groups

class FeatureResponse(FeatureBase):
    id: uuid.UUID
    mvp_plan_id: uuid.UUID
    feature_group_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Feature Group Schemas ---
class FeatureGroupBase(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    display_order: int = 0

class FeatureGroupCreate(FeatureGroupBase):
    pass

class FeatureGroupUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    display_order: Optional[int] = None

class FeatureGroupResponse(FeatureGroupBase):
    id: uuid.UUID
    mvp_plan_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    features: List[FeatureResponse] = []

    class Config:
        from_attributes = True

# --- MVP Plan Schemas ---
class MVPPlanBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: Optional[str] = None

class MVPPlanCreate(MVPPlanBase):
    project_id: uuid.UUID

class MVPPlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    version: Optional[int] = None

class MVPPlanResponse(MVPPlanBase):
    id: uuid.UUID
    organization_id: uuid.UUID
    project_id: uuid.UUID
    status: str
    version: int
    created_by: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    feature_groups: List[FeatureGroupResponse] = []

    class Config:
        from_attributes = True
