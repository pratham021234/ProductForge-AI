import uuid
from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime

class EmotionalStateSchema(BaseModel):
    state: str
    score: Optional[int] = Field(None, ge=1, le=10)

class UserJourneyStageBase(BaseModel):
    stage_name: str
    position: int
    goals: List[str] = []
    actions: List[str] = []
    pain_points: List[str] = []
    opportunities: List[str] = []
    emotional_state: Optional[EmotionalStateSchema] = None
    friction_score: Optional[float] = None

class UserJourneyStageCreate(UserJourneyStageBase):
    pass

class UserJourneyStageResponse(UserJourneyStageBase):
    id: uuid.UUID
    journey_map_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class JourneyRecommendationBase(BaseModel):
    category: str
    recommendation: str
    priority: int = 5

class JourneyRecommendationCreate(JourneyRecommendationBase):
    pass

class JourneyRecommendationResponse(JourneyRecommendationBase):
    id: uuid.UUID
    journey_map_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class JourneyMapSummary(BaseModel):
    top_friction_points: List[str] = []
    biggest_opportunities: List[str] = []
    highest_drop_off_risk_stage: Optional[str] = None
    strongest_retention_opportunity: Optional[str] = None

class UserJourneyMapBase(BaseModel):
    title: str = "User Journey Map"
    summary: Optional[JourneyMapSummary] = None

class UserJourneyMapCreate(UserJourneyMapBase):
    stages: List[UserJourneyStageCreate] = []
    recommendations: List[JourneyRecommendationCreate] = []

class UserJourneyMapResponse(UserJourneyMapBase):
    id: uuid.UUID
    project_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    stages: List[UserJourneyStageResponse] = []
    recommendations: List[JourneyRecommendationResponse] = []

    class Config:
        from_attributes = True

class JourneyGenerationResponse(BaseModel):
    status: str
    message: str
    journey: Optional[UserJourneyMapResponse] = None
