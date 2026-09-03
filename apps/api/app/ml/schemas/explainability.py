from typing import List
from pydantic import BaseModel
import uuid
from datetime import datetime

class FeatureFactor(BaseModel):
    feature: str
    impact: float
    direction: str

class ExplanationResponse(BaseModel):
    prediction_id: uuid.UUID
    success_probability: float
    confidence_score: float
    
    positive_factors: List[FeatureFactor]
    negative_factors: List[FeatureFactor]
    feature_importance: List[FeatureFactor]
    
    summary: str
    risk_analysis: str
    recommendations: List[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class GenerateExplanationRequest(BaseModel):
    prediction_id: uuid.UUID
