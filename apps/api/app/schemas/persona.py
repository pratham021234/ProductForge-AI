import uuid
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field

class PersonaBase(BaseModel):
    name: str = Field(..., description="Name of the persona")
    age_range: Optional[str] = Field(None, description="Age range of the persona")
    role: Optional[str] = Field(None, description="Job role or title")
    goals: List[str] = Field(default_factory=list, description="List of persona goals")
    pain_points: List[str] = Field(default_factory=list, description="List of persona pain points")
    tools_used: List[str] = Field(default_factory=list, description="Tools currently used by the persona")
    buying_motivations: List[str] = Field(default_factory=list, description="Motivations for buying")

class PersonaCreate(PersonaBase):
    project_id: uuid.UUID

class PersonaResponse(PersonaBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class ICPBase(BaseModel):
    title: str = Field(..., description="Title of the ICP")
    company_size: Optional[str] = Field(None, description="Target company size")
    industry: Optional[str] = Field(None, description="Target industry")
    location: Optional[str] = Field(None, description="Target location")
    budget: Optional[str] = Field(None, description="Target budget range")
    goals: List[str] = Field(default_factory=list, description="ICP business goals")
    pain_points: List[str] = Field(default_factory=list, description="ICP pain points")

class ICPCreate(ICPBase):
    project_id: uuid.UUID

class ICPResponse(ICPBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class JTBDBase(BaseModel):
    job: str = Field(..., description="The job to be done")
    context: str = Field(..., description="Context of the job")
    desired_outcome: str = Field(..., description="Desired outcome")

class JTBDCreate(JTBDBase):
    project_id: uuid.UUID

class JTBDResponse(JTBDBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class UserJourneyBase(BaseModel):
    stage: str = Field(..., description="Stage of the journey")
    goal: str = Field(..., description="Goal of the user at this stage")
    pain_points: List[str] = Field(default_factory=list, description="Pain points at this stage")
    opportunities: List[str] = Field(default_factory=list, description="Opportunities at this stage")

class UserJourneyCreate(UserJourneyBase):
    project_id: uuid.UUID

class UserJourneyResponse(UserJourneyBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

# Agent Response Models
class PersonaAgentResponse(BaseModel):
    personas: List[PersonaBase]
    icp: ICPBase
    jtbd: List[JTBDBase]
    user_journey: List[UserJourneyBase]
