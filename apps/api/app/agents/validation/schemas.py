from pydantic import BaseModel, Field
from typing import List

class ValidationResult(BaseModel):
    """
    Direct output schema from the Gemini 2.5 Pro LLM for Idea Validation.
    """
    pain_score: int = Field(..., ge=1, le=10, description="Score from 1 to 10 for problem severity")
    market_score: int = Field(..., ge=1, le=10, description="Score from 1 to 10 for market opportunity")
    risk_score: int = Field(..., ge=1, le=10, description="Score from 1 to 10 for risk level (higher means more risk)")
    executive_summary: str = Field(..., description="A 2-3 paragraph summary of the validation")
    strengths: List[str] = Field(..., description="List of key strengths for this idea")
    risks: List[str] = Field(..., description="List of major risks")
    suggestions: List[str] = Field(..., description="Actionable suggestions for the founder")
