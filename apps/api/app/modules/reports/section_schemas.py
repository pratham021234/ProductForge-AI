from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any

class SectionBase(BaseModel):
    status: str  # e.g., 'available', 'unavailable'
    source_module: str
    source_record_id: Optional[str] = None
    reason: Optional[str] = None

class IdeaValidationReportSection(SectionBase):
    startup_idea: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None
    target_customer: Optional[str] = None
    problem_analysis: Optional[str] = None
    pain_severity: Optional[str] = None
    market_opportunity: Optional[str] = None
    demand_indicators: Optional[str] = None
    competition_assessment: Optional[str] = None
    risk_assessment: Optional[str] = None
    validation_score: Optional[float] = None
    recommendations: Optional[List[str]] = None

class CompetitorProfile(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    strengths: List[str] = []
    weaknesses: List[str] = []
    features: List[str] = []
    pricing: Optional[Dict[str, Any]] = None
    positioning: Optional[str] = None

class CompetitorIntelligenceReportSection(SectionBase):
    competitors: List[CompetitorProfile] = []
    feature_matrix: Optional[Dict[str, Any]] = None
    pricing_analysis: Optional[Dict[str, Any]] = None
    market_gaps: Optional[List[Dict[str, Any]]] = None
    competitive_insights: Optional[List[str]] = None

class CustomerResearchReportSection(SectionBase):
    icp: Optional[Dict[str, Any]] = None
    personas: List[Dict[str, Any]] = []
    jtbd: Optional[Dict[str, Any]] = None
    user_journeys: List[Dict[str, Any]] = []
    pain_points: List[str] = []
    research_insights: List[str] = []

class MVPStrategyReportSection(SectionBase):
    must_have: List[Dict[str, Any]] = []
    should_have: List[Dict[str, Any]] = []
    could_have: List[Dict[str, Any]] = []
    wont_have: List[Dict[str, Any]] = []
    prioritized_features: List[Dict[str, Any]] = []
    mvp_recommendations: Optional[str] = None

class ProductRoadmapReportSection(SectionBase):
    phases: List[Dict[str, Any]] = []
    quarters: List[Dict[str, Any]] = []
    milestones: List[Dict[str, Any]] = []
    sprints: List[Dict[str, Any]] = []
    timeline: Optional[str] = None

class TechnicalArchitectureReportSection(SectionBase):
    recommended_stack: Optional[Dict[str, Any]] = None
    infrastructure: Optional[Dict[str, Any]] = None
    database_schema: Optional[Dict[str, Any]] = None
    api_specification: Optional[Dict[str, Any]] = None
    architecture_diagram: Optional[str] = None  # Mermaid diagram
    technical_recommendations: List[str] = []

class CostEstimationReportSection(SectionBase):
    team_size: Optional[str] = None
    development_timeline: Optional[str] = None
    development_cost: Optional[int] = None
    infrastructure_cost: Optional[int] = None
    ai_cost: Optional[int] = None
    monthly_operating_cost: Optional[int] = None
    total_mvp_cost: Optional[int] = None
    assumptions: List[str] = []

class StartupPredictionReportSection(SectionBase):
    model: Optional[str] = None
    success_probability: Optional[float] = None
    confidence: Optional[float] = None
    risk_factors: List[str] = []
    explanation: Optional[str] = None
    features: Optional[Dict[str, Any]] = None

class ExecutiveSummarySection(SectionBase):
    content: Optional[str] = None
