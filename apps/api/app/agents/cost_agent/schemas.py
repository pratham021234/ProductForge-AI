from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class CostBreakdownItem(BaseModel):
    category: str = Field(..., description="E.g., Backend Development, Frontend Development, DevOps")
    estimated_cost: float = Field(..., description="Estimated cost for this category")
    description: str = Field(..., description="What this covers")

class CostEstimationResultSchema(BaseModel):
    timeline_months: int = Field(..., description="Estimated timeline in months")
    team_size: int = Field(..., description="Estimated team size")
    team_recommendation: List[str] = Field(..., description="List of recommended roles (e.g., 1 Backend Engineer)")
    estimated_budget: float = Field(..., description="Total estimated development budget")
    cloud_cost_monthly: float = Field(..., description="Estimated monthly cloud infrastructure cost")
    maintenance_cost_monthly: float = Field(..., description="Estimated monthly maintenance cost")
    risk_buffer_percentage: float = Field(..., description="Risk buffer percentage (e.g., 20.0)")
    cost_breakdown: List[CostBreakdownItem] = Field(..., description="Detailed cost breakdown table")
    reasoning: str = Field(..., description="LLM reasoning for the estimates")
