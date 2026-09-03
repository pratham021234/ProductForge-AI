import uuid
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field

class CompetitorBase(BaseModel):
    name: str = Field(..., description="Name of the competitor")
    description: Optional[str] = Field(None, description="Brief description of the competitor")
    website: Optional[str] = Field(None, description="Competitor website URL")
    category: Optional[str] = Field(None, description="Category of the competitor (e.g. CRM, Analytics)")
    tagline: Optional[str] = Field(None, description="Short company tagline or value proposition")
    market_position: Optional[str] = Field("Challenger", description="Leader, Challenger, Niche, or Incumbent")
    threat_level: Optional[str] = Field("Medium", description="Low, Medium, High, or Critical")
    strength_score: Optional[int] = Field(75, ge=0, le=100, description="Overall competitor strength index 0-100")
    pricing_tier: Optional[str] = Field("$29 - $99/mo", description="Summary pricing tier")
    pricing_details: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Monthly, annual, enterprise details")
    swot_analysis: Optional[Dict[str, List[str]]] = Field(default_factory=dict, description="Strengths, weaknesses, opportunities, threats")

class CompetitorCreate(CompetitorBase):
    project_id: uuid.UUID

class CompetitorResponse(CompetitorBase):
    id: uuid.UUID
    project_id: Optional[uuid.UUID] = None
    model_config = ConfigDict(from_attributes=True)

class PricingAnalysisBase(BaseModel):
    average_price: Optional[str] = "$49/mo"
    lowest_price: Optional[str] = "$19/mo"
    highest_price: Optional[str] = "$149/mo"
    median_price: Optional[str] = "$39/mo"
    pricing_model: Optional[str] = "Tiered Subscription"
    pricing_summary: Optional[str] = None
    distribution: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    ai_pricing_insights: Optional[str] = None

class PricingAnalysisCreate(PricingAnalysisBase):
    project_id: uuid.UUID

class PricingAnalysisResponse(PricingAnalysisBase):
    id: uuid.UUID
    project_id: Optional[uuid.UUID] = None
    model_config = ConfigDict(from_attributes=True)

class FeatureMatrixBase(BaseModel):
    feature: str = Field(..., description="Name of the feature")
    category: Optional[str] = Field("Core Platform", description="Feature category")
    competitor_support: Dict[str, Any] = Field(default_factory=dict, description="Dictionary mapping competitor name to support status")

class FeatureMatrixCreate(FeatureMatrixBase):
    project_id: uuid.UUID

class FeatureMatrixResponse(FeatureMatrixBase):
    id: uuid.UUID
    project_id: Optional[uuid.UUID] = None
    model_config = ConfigDict(from_attributes=True)

class MarketGapBase(BaseModel):
    gap: str = Field(..., description="Description of the market gap")
    impact: str = Field(..., description="Impact of the gap on users")
    opportunity_score: int = Field(..., ge=0, le=100, description="Score representing the opportunity size")
    category: Optional[str] = Field("Automation", description="Automation, Analytics, AI Features, SMB Market, Enterprise Market")
    market_demand: Optional[int] = Field(80, ge=0, le=100, description="Market demand score 0-100")
    competition_level: Optional[int] = Field(35, ge=0, le=100, description="Competition level score 0-100")
    quadrant: Optional[str] = Field("High Demand / Low Competition", description="Opportunity Matrix quadrant")
    recommendation: Optional[str] = Field("Build Now", description="Build Now, Build Later, or Avoid")

class MarketGapCreate(MarketGapBase):
    project_id: uuid.UUID

class MarketGapResponse(MarketGapBase):
    id: uuid.UUID
    project_id: Optional[uuid.UUID] = None
    model_config = ConfigDict(from_attributes=True)

# Side-by-Side Competitor Comparison Schemas
class ComparisonOverviewItem(BaseModel):
    competitor_id: uuid.UUID
    name: str
    website: Optional[str] = None
    category: Optional[str] = None
    market_position: str = "Challenger"
    threat_level: str = "Medium"
    strength_score: int = 75
    pricing_tier: str = "$29 - $99/mo"
    company_size: str = "50-200 Employees"
    target_market: str = "SMB & Mid-Market"
    ai_summary: str = ""

class ComparisonFeatureItem(BaseModel):
    feature_name: str
    category: str = "Core Features"
    support_by_competitor: Dict[str, str] = {} # competitor_name -> "supported" | "partial" | "missing"

class ComparisonPricingItem(BaseModel):
    competitor_id: uuid.UUID
    name: str
    monthly_price: str
    annual_price: str
    enterprise_price: str
    free_trial: bool = True
    freemium: bool = False

class ComparisonSWOTItem(BaseModel):
    competitor_id: uuid.UUID
    name: str
    strengths: List[str] = []
    weaknesses: List[str] = []
    opportunities: List[str] = []
    threats: List[str] = []

class ComparisonAIRecommendation(BaseModel):
    best_overall: str
    best_value: str
    best_enterprise: str
    biggest_competitor: str
    market_opportunity: str
    strategic_takeaway: str

class CompetitorComparisonResponse(BaseModel):
    project_id: uuid.UUID
    competitors: List[ComparisonOverviewItem] = []
    features: List[ComparisonFeatureItem] = []
    pricing: List[ComparisonPricingItem] = []
    swot: List[ComparisonSWOTItem] = []
    ai_recommendation: ComparisonAIRecommendation

# Agent Response Models
class CompetitorAgentResponse(BaseModel):
    competitors: List[CompetitorBase]
    pricing_analysis: PricingAnalysisBase
    feature_matrix: List[FeatureMatrixBase]
    market_gaps: List[MarketGapBase]
