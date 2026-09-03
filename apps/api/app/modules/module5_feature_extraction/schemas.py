import uuid
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime

class Module5ExtractedFeatureResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    name: str
    description: Optional[str] = None
    problem_solved: Optional[str] = None
    target_persona: Optional[str] = None
    category: Optional[str] = None
    source_evidence: Optional[Dict[str, Any]] = None
    generated_by: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AgentFeatureOutput(BaseModel):
    name: str
    description: str
    problem_solved: str
    target_persona: str
    category: str
    source_evidence: Dict[str, Any]

class AgentFeatureCollection(BaseModel):
    features: List[AgentFeatureOutput]
