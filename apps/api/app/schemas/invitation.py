from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

class InvitationCreate(BaseModel):
    email: EmailStr
    role: str

class InvitationInDB(BaseModel):
    id: UUID
    organization_id: UUID
    email: str
    role: str
    status: str
    expires_at: datetime
    invited_by: Optional[UUID]
    model_config = ConfigDict(from_attributes=True)

class Invitation(InvitationInDB):
    pass
