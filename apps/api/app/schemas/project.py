from typing import Optional, List
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum

class ProjectStatus(str, Enum):
    DRAFT = "Draft"
    RESEARCHING = "Researching"
    PLANNING = "Planning"
    BUILDING = "Building"
    LAUNCHED = "Launched"
    ARCHIVED = "Archived"

class ProjectBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=100)
    description: Optional[str] = Field(None, max_length=5000)
    industry: str
    country: str
    target_market: str
    status: ProjectStatus = ProjectStatus.DRAFT

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = Field(None, max_length=5000)
    industry: Optional[str] = None
    country: Optional[str] = None
    target_market: Optional[str] = None
    status: Optional[ProjectStatus] = None
    is_archived: Optional[bool] = None

class ProjectInDBBase(ProjectBase):
    id: UUID
    organization_id: UUID
    is_archived: bool
    created_by: Optional[UUID]
    updated_by: Optional[UUID]
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class Project(ProjectInDBBase):
    pass

class PaginatedProjectsResponse(BaseModel):
    items: List[Project]
    total: int
    page: int
    size: int
    pages: int
