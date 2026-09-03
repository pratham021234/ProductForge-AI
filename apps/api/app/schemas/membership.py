from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.schemas.user import User

class MembershipBase(BaseModel):
    role: str

class MembershipCreate(MembershipBase):
    organization_id: UUID
    user_id: UUID

class MembershipUpdate(BaseModel):
    role: str

class MembershipInDB(MembershipBase):
    id: UUID
    user_id: UUID
    organization_id: UUID
    invited_by: Optional[UUID]
    joined_at: datetime
    model_config = ConfigDict(from_attributes=True)

class Membership(MembershipInDB):
    user: Optional[User] = None
