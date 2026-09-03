from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

# Output Schemas for Gemini Structured Output
class OpportunityItem(BaseModel):
    title: str = Field(..., description="Title of the opportunity")
    description: str = Field(..., description="Detailed explanation")
    evidence: List[str] = Field(..., description="Evidence derived strictly from the available report data")
    impact: str = Field(..., description="high, medium, or low")
    confidence: float = Field(..., description="Numeric confidence 0.0 to 1.0")

class RiskItem(BaseModel):
    title: str = Field(..., description="Title of the risk")
    description: str = Field(..., description="Detailed explanation")
    severity: str = Field(..., description="high, medium, or low")
    probability: float = Field(..., description="Numeric probability 0.0 to 1.0")
    evidence: List[str] = Field(..., description="Evidence derived strictly from the available report data")
    mitigation: str = Field(..., description="Actionable mitigation strategy")

class RecommendationItem(BaseModel):
    title: str = Field(..., description="Title of the recommendation")
    action: str = Field(..., description="Specific action to take")
    reason: str = Field(..., description="Reasoning based on the analysis")
    priority: str = Field(..., description="high, medium, or low")
    expected_impact: str = Field(..., description="high, medium, or low")
    related_module: str = Field(..., description="The module this relates to (e.g., customer_research)")

class ProductPositioning(BaseModel):
    category: str = Field(...)
    primary_customer: str = Field(...)
    primary_problem: str = Field(...)
    core_benefit: str = Field(...)
    differentiator: str = Field(...)
    alternative: str = Field(...)
    one_line_positioning: str = Field(...)
    positioning_statement: str = Field(...)

class NextStepItem(BaseModel):
    order: int = Field(...)
    action: str = Field(...)
    reason: str = Field(...)
    priority: str = Field(...)
    estimated_effort: str = Field(...)

class ScoreBreakdownInput(BaseModel):
    problem_severity: float = Field(..., description="Score out of 10")
    market_opportunity: float = Field(..., description="Score out of 10")
    demand_evidence: float = Field(..., description="Score out of 10")
    competitive_position: float = Field(..., description="Score out of 10")
    differentiation: float = Field(..., description="Score out of 10")
    customer_fit: float = Field(..., description="Score out of 10")
    mvp_feasibility: float = Field(..., description="Score out of 10")
    technical_feasibility: float = Field(..., description="Score out of 10")
    economics: float = Field(..., description="Score out of 10")
    risk: float = Field(..., description="Score out of 10")

class ExecutiveAnalysisLLMOutput(BaseModel):
    decision: str = Field(..., description="One of: PROCEED, PROCEED_WITH_CAUTION, VALIDATE_FIRST, RETHINK, DO_NOT_BUILD")
    confidence: str = Field(..., description="high, medium, or low")
    executive_summary: str = Field(..., description="Concise executive summary answering core strategic questions")
    score_breakdown: ScoreBreakdownInput = Field(..., description="Scores out of 10 for each dimension")
    opportunities: List[OpportunityItem] = Field(..., max_length=7)
    risks: List[RiskItem] = Field(..., max_length=7)
    strategic_recommendations: List[RecommendationItem] = Field(..., max_length=7)
    product_positioning: ProductPositioning = Field(...)
    why_product_could_win: str = Field(..., description="Analysis of why it could win")
    why_product_could_fail: str = Field(..., description="Brutally honest analysis of why it could fail")
    recommended_next_steps: List[NextStepItem] = Field(...)

from typing import List, Dict, Optional, Any, Union
import uuid
from datetime import datetime

# API Response Schemas
class ExecutiveAnalysisResponse(BaseModel):
    id: Union[uuid.UUID, str]
    report_id: Union[uuid.UUID, str]
    overall_score: Optional[int] = None
    decision: Optional[str] = None
    confidence: Optional[str] = None
    generation_status: str
    executive_summary: Optional[str] = None
    score_breakdown: Optional[Dict[str, Any]] = None
    opportunities: Optional[List[Dict[str, Any]]] = None
    risks: Optional[List[Dict[str, Any]]] = None
    strategic_recommendations: Optional[List[Dict[str, Any]]] = None
    product_positioning: Optional[Dict[str, Any]] = None
    why_product_could_win: Optional[str] = None
    why_product_could_fail: Optional[str] = None
    recommended_next_steps: Optional[List[Dict[str, Any]]] = None
    created_at: Union[datetime, str]
    updated_at: Union[datetime, str]

    class Config:
        from_attributes = True
