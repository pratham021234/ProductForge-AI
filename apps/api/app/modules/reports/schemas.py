from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List, Dict, Any
from enum import Enum
import uuid
from datetime import datetime

class ReportStatus(str, Enum):
    DRAFT = "DRAFT"
    GENERATING = "GENERATING"
    AGGREGATING = "AGGREGATING"
    COMPLETED = "COMPLETED"
    PARTIAL = "PARTIAL"
    FAILED = "FAILED"

class ReportBase(BaseModel):
    name: str = Field(..., max_length=255)
    title: str = Field(..., max_length=255)
    description: Optional[str] = None

class ReportCreate(ReportBase):
    pass

from pydantic import BaseModel, ConfigDict, Field, AliasChoices

class ReportUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    title: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    metadata_: Optional[Dict[str, Any]] = Field(None, validation_alias=AliasChoices("metadata_", "metadata"))

class ReportStatusUpdate(BaseModel):
    status: ReportStatus

class ReportResponse(ReportBase):
    id: uuid.UUID
    project_id: uuid.UUID
    status: ReportStatus
    current_version: int
    completion_percentage: int
    metadata_: Dict[str, Any] = Field(default_factory=dict, validation_alias=AliasChoices("metadata_", "metadata"))
    sections: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime
    updated_at: datetime
    created_by: Optional[uuid.UUID] = None
    updated_by: Optional[uuid.UUID] = None

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

class ReportListResponse(BaseModel):
    items: List[ReportResponse]
    total: int
    page: int
    size: int
