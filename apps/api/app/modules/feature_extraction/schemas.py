import uuid
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class FeatureResponse(BaseModel):
    id: uuid.UUID
    feature_name: str
    feature_description: str
    feature_category: str
    business_value: int
    user_value: int
    innovation_score: int
    confidence_score: int
    reasoning: str
    created_at: datetime

    class Config:
        from_attributes = True

class FeatureExtractionResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    created_by: Optional[uuid.UUID] = None
    generation_status: str
    generated_at: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    features: List[FeatureResponse] = []

    class Config:
        from_attributes = True

class FeatureGenerationRequest(BaseModel):
    pass # Reserved for future configuration options

class FeatureGenerationResponse(BaseModel):
    status: str
    message: str
    extraction: Optional[FeatureExtractionResponse] = None

class FeatureListResponse(BaseModel):
    core_features: List[FeatureResponse] = []
    ai_features: List[FeatureResponse] = []
    automation_features: List[FeatureResponse] = []
    growth_features: List[FeatureResponse] = []
    analytics_features: List[FeatureResponse] = []
    differentiator_features: List[FeatureResponse] = []
    collaboration_features: List[FeatureResponse] = []
    integrations_features: List[FeatureResponse] = []

# Output schema for the agent
class FeatureOutputItem(BaseModel):
    name: str
    description: str
    category: str
    business_value: int
    user_value: int
    innovation_score: int
    confidence_score: int
    reasoning: str

class FeatureAgentOutput(BaseModel):
    core_features: List[FeatureOutputItem] = []
    ai_features: List[FeatureOutputItem] = []
    automation_features: List[FeatureOutputItem] = []
    growth_features: List[FeatureOutputItem] = []
    analytics_features: List[FeatureOutputItem] = []
    differentiator_features: List[FeatureOutputItem] = []
