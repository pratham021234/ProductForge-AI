import uuid
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class StrategicRecommendation(BaseModel):
    category: str # Product, Marketing, MVP, Risk
    recommendation: str

class ResearchInsightBase(BaseModel):
    top_pain_point: Optional[str] = None
    biggest_opportunity: Optional[str] = None
    primary_buyer: Optional[str] = None
    primary_goal: Optional[str] = None
    positioning: Optional[str] = None
    customer_maturity: Optional[str] = None
    recommendations_json: Optional[Dict[str, List[str]]] = None

class ResearchInsightCreate(ResearchInsightBase):
    pass

class ResearchInsightResponse(ResearchInsightBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Used for the unified dashboard response
class UnifiedDashboardResponse(BaseModel):
    insights: Optional[ResearchInsightResponse] = None
    icp: Optional[Dict[str, Any]] = None
    personas: List[Dict[str, Any]] = []
    jtbd: List[Dict[str, Any]] = []
    journey: Optional[Dict[str, Any]] = None

class DashboardGenerationResponse(BaseModel):
    status: str
    message: str
    insights: Optional[ResearchInsightResponse] = None
