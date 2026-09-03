from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class CompetitorPricingBase(BaseModel):
    plan_name: str
    pricing_model: Optional[str] = None
    monthly_price: Optional[float] = None
    annual_price: Optional[float] = None
    currency: str = "USD"
    free_trial: bool = False
    freemium: bool = False
    target_segment: Optional[str] = None

class CompetitorPricingCreate(CompetitorPricingBase):
    project_id: UUID
    competitor_id: UUID

class CompetitorPricingResponse(CompetitorPricingBase):
    id: UUID
    project_id: UUID
    competitor_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PricingAnalysisBase(BaseModel):
    lowest_price: Optional[float] = None
    highest_price: Optional[float] = None
    average_price: Optional[float] = None
    median_price: Optional[float] = None
    pricing_summary: Optional[str] = None
    market_position: Optional[str] = None

class PricingAnalysisResponse(PricingAnalysisBase):
    id: UUID
    project_id: UUID
    generated_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PricingSnapshotBase(BaseModel):
    monthly_price: Optional[float] = None
    annual_price: Optional[float] = None
    notes: Optional[str] = None

class PricingSnapshotResponse(PricingSnapshotBase):
    id: UUID
    competitor_id: UUID
    snapshot_date: datetime
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PricingReportResponse(BaseModel):
    analysis: Optional[PricingAnalysisResponse] = None
    competitor_pricing: List[CompetitorPricingResponse] = []
    
class PricingSummaryResponse(BaseModel):
    lowest_price: Optional[float] = None
    highest_price: Optional[float] = None
    average_price: Optional[float] = None
    median_price: Optional[float] = None
