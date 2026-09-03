from pydantic import BaseModel, Field

class PredictionExplainabilitySchema(BaseModel):
    explanation: str = Field(..., description="Explain why this startup has this success probability.")
