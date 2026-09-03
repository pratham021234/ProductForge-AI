import uuid
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class Module5MVPScopeItemResponse(BaseModel):
    id: uuid.UUID
    mvp_scope_id: uuid.UUID
    feature_name: str
    category: str
    reasoning: Optional[str] = None
    priority_score: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Module5MVPScopeResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    summary: Optional[str] = None
    items: List[Module5MVPScopeItemResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Agent output schema
class AgentScopeItem(BaseModel):
    feature: str
    reason: str
    score: int

class AgentScopeOutput(BaseModel):
    build_now: List[AgentScopeItem]
    build_later: List[AgentScopeItem]
    avoid: List[AgentScopeItem]
    summary: str
