from pydantic import BaseModel, HttpUrl, Field, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID

class NotificationPreferences(BaseModel):
    email_notifications: bool
    marketing_emails: bool
    product_updates: bool
    security_alerts: bool
    project_updates: bool
    weekly_reports: bool

class UserProfileUpdate(BaseModel):
    first_name: str = Field(..., min_length=1)
    last_name: str = Field(..., min_length=1)
    display_name: Optional[str] = None
    bio: Optional[str] = Field(None, max_length=500)
    job_title: Optional[str] = None
    company: Optional[str] = None
    website: Optional[HttpUrl] = None
    location: Optional[str] = None
    timezone: Optional[str] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)
    # Note: Regex could be added here for complexity, but we'll do it in service for cleaner errors

class UserProfileResponse(BaseModel):
    id: UUID
    email: str
    first_name: str
    last_name: str
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    job_title: Optional[str] = None
    company: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None
    timezone: Optional[str] = None
    preferences: NotificationPreferences
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
