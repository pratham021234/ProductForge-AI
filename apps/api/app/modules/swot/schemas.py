from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID

from app.modules.swot.models import SWOTCategory

class SWOTItemBase(BaseModel):
    category: SWOTCategory
    title: str = Field(..., max_length=255)
    description: str
    confidence_score: Optional[float] = Field(None, ge=1.0, le=10.0)
    reasoning: Optional[str] = None

class SWOTItemCreate(SWOTItemBase):
    pass

class SWOTItemResponse(SWOTItemBase):
    id: UUID
    swot_analysis_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SWOTAnalysisBase(BaseModel):
    project_id: UUID
    competitor_id: UUID

class SWOTAnalysisCreate(SWOTAnalysisBase):
    pass

class SWOTAnalysisResponse(SWOTAnalysisBase):
    id: UUID
    generated_at: datetime
    created_at: datetime
    updated_at: datetime
    items: List[SWOTItemResponse] = Field(default_factory=list)

    class Config:
        from_attributes = True

# JSON schema expected from the AI Agent
class AIGeneratedSWOT(BaseModel):
    strengths: List[SWOTItemBase] = Field(default_factory=list)
    weaknesses: List[SWOTItemBase] = Field(default_factory=list)
    opportunities: List[SWOTItemBase] = Field(default_factory=list)
    threats: List[SWOTItemBase] = Field(default_factory=list)
