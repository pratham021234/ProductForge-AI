from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from uuid import UUID


# ---------------------------------------------------------------------------
# CustomerResearch
# ---------------------------------------------------------------------------

class CustomerResearchBase(BaseModel):
    project_id: UUID
    status: str = Field(default="draft", max_length=50)
    summary: Optional[str] = None
    target_customer: Optional[str] = Field(None, max_length=255)


class CustomerResearchCreate(CustomerResearchBase):
    pass


class CustomerResearchUpdate(BaseModel):
    status: Optional[str] = None
    summary: Optional[str] = None
    target_customer: Optional[str] = None


class PersonaResponse(BaseModel):
    id: UUID
    research_id: UUID
    persona_type: Optional[str] = None  # primary | secondary | decision_maker | None
    name: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    age_range: Optional[str] = None
    summary: Optional[str] = None
    goals: Optional[List[Any]] = None
    pain_points: Optional[List[Any]] = None
    motivations: Optional[List[Any]] = None
    challenges: Optional[List[Any]] = None
    preferred_tools: Optional[List[Any]] = None
    is_primary: bool = False
    generated_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class JTBDResponse(BaseModel):
    id: UUID
    research_id: UUID
    job_type: str
    statement: str
    context: Optional[str] = None
    desired_outcome: Optional[str] = None
    importance: int = 5
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class UserJourneyResponse(BaseModel):
    id: UUID
    research_id: UUID
    stage: str
    stage_order: int
    customer_goal: Optional[str] = None
    customer_actions: Optional[List[Any]] = None
    pain_points: Optional[List[Any]] = None
    opportunities: Optional[List[Any]] = None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class CustomerResearchResponse(CustomerResearchBase):
    id: UUID
    created_at: datetime
    updated_at: datetime
    personas: List[PersonaResponse] = Field(default_factory=list)
    jtbd: List[JTBDResponse] = Field(default_factory=list)
    user_journeys: List[UserJourneyResponse] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)


class CustomerResearchSummary(BaseModel):
    id: UUID
    project_id: UUID
    status: str
    summary: Optional[str] = None
    target_customer: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    persona_count: int = 0
    jtbd_count: int = 0
    journey_count: int = 0
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Persona CRUD
# ---------------------------------------------------------------------------

class PersonaCreate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    role: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    age_range: Optional[str] = Field(None, max_length=100)
    goals: Optional[List[Any]] = None
    pain_points: Optional[List[Any]] = None
    motivations: Optional[List[Any]] = None
    challenges: Optional[List[Any]] = None
    preferred_tools: Optional[List[Any]] = None
    is_primary: bool = False
    persona_type: Optional[str] = None
    summary: Optional[str] = None

class PersonaUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    age_range: Optional[str] = None
    goals: Optional[List[Any]] = None
    pain_points: Optional[List[Any]] = None
    motivations: Optional[List[Any]] = None
    challenges: Optional[List[Any]] = None
    preferred_tools: Optional[List[Any]] = None
    is_primary: Optional[bool] = None
    persona_type: Optional[str] = None
    summary: Optional[str] = None


# ---------------------------------------------------------------------------
# AI Persona Generation
# ---------------------------------------------------------------------------

class PersonaGenerateResponse(BaseModel):
    """Returned after a successful AI persona generation run."""
    personas: List[PersonaResponse]
    generated_count: int = 0
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Persona Comparison Schemas
# ---------------------------------------------------------------------------

class PersonaComparisonRadarPoint(BaseModel):
    dimension: str  # Price Sensitivity, Tech Adoption, Decision Velocity, Feature Demand, Risk Aversion
    scores: Dict[str, int] = {}  # persona_name -> score 0-100

class PersonaComparisonCategory(BaseModel):
    category_name: str
    attributes: Dict[str, Dict[str, Any]] = {}  # attribute_name -> { persona_name: value }

class PersonaComparisonInsight(BaseModel):
    overlap_summary: List[str] = []
    differences_summary: List[str] = []
    recommended_strategy: str = ""
    mvp_focus_area: str = ""

class PersonaComparisonResponse(BaseModel):
    project_id: UUID
    personas: List[PersonaResponse] = []
    radar_data: List[PersonaComparisonRadarPoint] = []
    categories: List[PersonaComparisonCategory] = []
    insights: PersonaComparisonInsight


# ---------------------------------------------------------------------------
# JTBD
# ---------------------------------------------------------------------------

class JTBDCreate(BaseModel):
    job_type: str = Field(..., max_length=50)
    statement: str
    context: Optional[str] = None
    desired_outcome: Optional[str] = None
    importance: int = Field(default=5, ge=1, le=10)


# ---------------------------------------------------------------------------
# UserJourney
# ---------------------------------------------------------------------------

class UserJourneyCreate(BaseModel):
    stage: str = Field(..., max_length=100)
    stage_order: int
    customer_goal: Optional[str] = None
    customer_actions: Optional[List[Any]] = None
    pain_points: Optional[List[Any]] = None
    opportunities: Optional[List[Any]] = None

# ---------------------------------------------------------------------------
# ICP (Ideal Customer Profile) - Phase 3.3
# ---------------------------------------------------------------------------

class CustomerICPBase(BaseModel):
    industry: Optional[str] = None
    customer_segment: Optional[str] = None
    company_size: Optional[str] = None
    revenue_range: Optional[str] = None
    geography: Optional[str] = None
    
    buyer_type: Optional[List[str]] = None
    
    monthly_budget: Optional[str] = None
    technology_maturity: Optional[str] = None
    digital_adoption_score: Optional[int] = None
    
    pain_points: Optional[List[str]] = None
    goals: Optional[List[str]] = None
    buying_triggers: Optional[List[str]] = None
    objections: Optional[List[str]] = None
    
    positioning: Optional[str] = None
    executive_summary: Optional[str] = None

class CustomerICPUpdate(CustomerICPBase):
    pass

class CustomerICPResponse(CustomerICPBase):
    id: UUID
    project_id: UUID
    version: int
    is_deleted: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CustomerICPHistoryResponse(BaseModel):
    id: UUID
    version: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
