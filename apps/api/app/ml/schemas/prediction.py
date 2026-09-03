from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class PredictionRequest(BaseModel):
    """
    Input schema for ML prediction.
    Legacy fields (industry, market_size, etc.) map to canonical ML features.
    The canonical fields (validation_score, market_score, etc.) take priority when provided.
    """
    # Legacy / integration fields
    industry: str = Field(default="Technology", description="Startup industry (e.g. SaaS, FinTech, HealthTech)")
    market_size: float = Field(default=5e9, description="Market size in USD (numeric)")
    competition_score: float = Field(default=50.0, ge=0, le=100, description="Competition intensity 0-100")
    pricing_model: str = Field(default="Subscription", description="Pricing model (e.g. Subscription, Freemium)")
    target_users: str = Field(default="SMB", description="Target audience (e.g. Small Businesses)")
    team_size: int = Field(default=3, ge=1, description="Number of founders/employees")
    funding_stage: str = Field(default="Seed", description="Current funding stage (e.g. Bootstrapped, Seed)")

    # Canonical ML feature overrides (preferred when present)
    validation_score: Optional[float] = Field(default=None, ge=0, le=100, description="Idea Validation Score 0-100")
    market_score: Optional[float] = Field(default=None, ge=0, le=100, description="Market Size Score 0-100")
    audience_size: Optional[float] = Field(default=None, ge=0, description="Target audience size (absolute number)")
    feature_count: Optional[float] = Field(default=None, ge=0, description="Number of MVP features")
    complexity_score: Optional[float] = Field(default=None, ge=0, le=10, description="Technical complexity 0-10")
    pricing_score: Optional[float] = Field(default=None, ge=0, le=100, description="Pricing attractiveness 0-100")


class PredictionResponse(BaseModel):
    id: UUID
    success_probability: float = Field(..., description="Probability of success 0-100")
    confidence_score: float = Field(..., description="Model confidence score 0-100")
    risk_level: str = Field(..., description="High, Medium, or Low Risk")
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionHistoryResponse(BaseModel):
    items: List[PredictionResponse]
    total: int
    page: int
    size: int


class PredictionDetailFeature(BaseModel):
    feature_name: str
    feature_value: str
    feature_type: str

    class Config:
        from_attributes = True


class PredictionDetailResponse(PredictionResponse):
    features: List[PredictionDetailFeature]

    class Config:
        from_attributes = True
