import uuid
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class GeneratePRDRequest(BaseModel):
    feature_name: str
    feature_id: Optional[uuid.UUID] = None

class Module5PRDUserStoryResponse(BaseModel):
    id: uuid.UUID
    prd_id: uuid.UUID
    title: str
    description: str
    priority: str

    class Config:
        from_attributes = True

class Module5PRDAcceptanceCriteriaResponse(BaseModel):
    id: uuid.UUID
    prd_id: uuid.UUID
    criterion: str

    class Config:
        from_attributes = True

class Module5PRDVersionResponse(BaseModel):
    id: uuid.UUID
    version_number: int
    change_summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class Module5FeaturePRDResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    feature_id: Optional[uuid.UUID] = None
    title: str
    feature_name: str
    
    purpose: Optional[str] = None
    problem_statement: Optional[str] = None
    business_value: Optional[str] = None
    
    functional_requirements: List[str] = []
    non_functional_requirements: List[str] = []
    success_metrics: List[str] = []
    dependencies: List[str] = []
    risks: List[str] = []
    future_enhancements: List[str] = []

    generated_by_ai: bool
    generation_version: int

    user_stories: List[Module5PRDUserStoryResponse] = []
    acceptance_criteria: List[Module5PRDAcceptanceCriteriaResponse] = []
    versions: List[Module5PRDVersionResponse] = []

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# AI Output Schemas
class AgentUserStory(BaseModel):
    title: str
    description: str
    priority: str

class AgentPRDOutput(BaseModel):
    purpose: str
    problem_statement: str
    business_value: str
    user_stories: List[AgentUserStory]
    acceptance_criteria: List[str]
    functional_requirements: List[str]
    non_functional_requirements: List[str]
    success_metrics: List[str]
    dependencies: List[str]
    risks: List[str]
    future_enhancements: List[str]
