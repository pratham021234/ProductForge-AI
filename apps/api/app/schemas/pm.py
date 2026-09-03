import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field

class FeatureBase(BaseModel):
    name: str = Field(..., description="Name of the feature")
    description: str = Field(..., description="Description of the feature")
    business_value: str = Field(..., description="Business value of the feature")
    user_value: str = Field(..., description="User value of the feature")
    implementation_complexity: str = Field(..., description="Implementation complexity (Low, Medium, High)")

class FeatureCandidateSchema(FeatureBase):
    pass

class RICEScoreSchema(BaseModel):
    reach: float = Field(..., description="Reach score")
    impact: float = Field(..., description="Impact score")
    confidence: float = Field(..., description="Confidence score (percentage e.g. 0.8)")
    effort: float = Field(..., description="Effort score")
    total_score: float = Field(..., description="Calculated RICE score")

class ICEScoreSchema(BaseModel):
    impact: float = Field(..., description="Impact score")
    confidence: float = Field(..., description="Confidence score")
    ease: float = Field(..., description="Ease score")
    total_score: float = Field(..., description="Calculated ICE score")

class MoSCoWScoreSchema(BaseModel):
    category: str = Field(..., description="Must Have, Should Have, Could Have, or Won't Have")
    reasoning: str = Field(..., description="Reasoning for this category")

class FeaturePrioritySchema(BaseModel):
    mvp_scope_category: str = Field(..., description="Build Now, Build Later, or Do Not Build")
    mvp_scope_reasoning: str = Field(..., description="Reasoning for this MVP scope category")
    rice_score: RICEScoreSchema
    ice_score: ICEScoreSchema
    moscow_score: MoSCoWScoreSchema

class FeatureWithPrioritySchema(FeatureCandidateSchema):
    priority: FeaturePrioritySchema

class ProductStrategySchema(BaseModel):
    vision: str = Field(..., description="Product vision")
    positioning_statement: str = Field(..., description="Positioning statement")
    target_audience: str = Field(..., description="Target audience description")
    unique_value_proposition: str = Field(..., description="Unique value proposition")
    north_star_metric: str = Field(..., description="North Star Metric")
    success_metrics: List[str] = Field(default_factory=list, description="List of success metrics")
    risks: List[str] = Field(default_factory=list, description="List of risks")

class RecommendationSchema(BaseModel):
    title: str = Field(..., description="Recommendation title")
    description: str = Field(..., description="Recommendation description")

class MVPPlanBase(BaseModel):
    pass

class MVPPlanResponse(MVPPlanBase):
    id: uuid.UUID
    project_id: uuid.UUID
    product_strategy: Optional[ProductStrategySchema] = None
    feature_candidates: List[FeatureWithPrioritySchema] = Field(default_factory=list)
    recommendations: List[RecommendationSchema] = Field(default_factory=list)
    
    model_config = ConfigDict(from_attributes=True)

# AI Output Models (what the PM Agent will output)
class FeatureDiscoveryAgentResponse(BaseModel):
    must_have: List[FeatureCandidateSchema]
    should_have: List[FeatureCandidateSchema]
    could_have: List[FeatureCandidateSchema]
    future: List[FeatureCandidateSchema]

class MVPScopeAgentResponse(BaseModel):
    build_now: List[str] = Field(..., description="List of feature names to build now")
    build_now_reasoning: str = Field(..., description="Reasoning for features to build now")
    build_later: List[str] = Field(..., description="List of feature names to build later")
    build_later_reasoning: str = Field(..., description="Reasoning for features to build later")
    do_not_build: List[str] = Field(..., description="List of feature names not to build")
    do_not_build_reasoning: str = Field(..., description="Reasoning for features not to build")

class RICEAgentResponse(BaseModel):
    feature_name: str
    rice: RICEScoreSchema

class ICEAgentResponse(BaseModel):
    feature_name: str
    ice: ICEScoreSchema

class MoSCoWAgentResponse(BaseModel):
    feature_name: str
    moscow: MoSCoWScoreSchema

class ProductStrategyAgentResponse(BaseModel):
    strategy: ProductStrategySchema
    recommendations: List[RecommendationSchema]
