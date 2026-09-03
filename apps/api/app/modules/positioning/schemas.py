from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from uuid import UUID

# DTOs
class CompetitiveAdvantageBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: str
    score: float = Field(..., ge=1.0, le=10.0)

class CompetitiveAdvantageResponse(CompetitiveAdvantageBase):
    id: UUID
    positioning_report_id: UUID

    class Config:
        from_attributes = True

class DifferentiatorBase(BaseModel):
    title: str = Field(..., max_length=255)
    description: str
    importance_score: float = Field(..., ge=1.0, le=10.0)

class DifferentiatorResponse(DifferentiatorBase):
    id: UUID
    positioning_report_id: UUID

    class Config:
        from_attributes = True

class MarketPositionBase(BaseModel):
    position_category: str = Field(..., max_length=255)
    description: str
    confidence_score: float = Field(..., ge=1.0, le=10.0)

class MarketPositionResponse(MarketPositionBase):
    id: UUID
    positioning_report_id: UUID

    class Config:
        from_attributes = True

class CompetitiveMoatBase(BaseModel):
    moat_type: str = Field(..., max_length=255)
    description: str
    strength_score: float = Field(..., ge=1.0, le=10.0)

class CompetitiveMoatResponse(CompetitiveMoatBase):
    id: UUID
    positioning_report_id: UUID

    class Config:
        from_attributes = True


class PositioningReportBase(BaseModel):
    project_id: UUID
    positioning_statement: Optional[str] = None
    unique_value_proposition: Optional[str] = None
    executive_summary: Optional[str] = None
    strategic_recommendations: Optional[str] = None

class PositioningReportResponse(PositioningReportBase):
    id: UUID
    generated_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    
    advantages: List[CompetitiveAdvantageResponse] = Field(default_factory=list)
    differentiators: List[DifferentiatorResponse] = Field(default_factory=list)
    market_positions: List[MarketPositionResponse] = Field(default_factory=list)
    moats: List[CompetitiveMoatResponse] = Field(default_factory=list)

    class Config:
        from_attributes = True

# JSON Schema expected from the AI Agent
class AIPositioningData(BaseModel):
    positioning_statement: str
    unique_value_proposition: str
    executive_summary: str
    strategic_recommendations: str
    advantages: List[CompetitiveAdvantageBase]
    differentiators: List[DifferentiatorBase]
    market_positions: List[MarketPositionBase]
    moats: List[CompetitiveMoatBase]
