from uuid import UUID
from datetime import datetime, timezone
import re
from fastapi import HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from passlib.context import CryptContext
import shutil
import os

from app.models.user import User
from app.models.session import Session as DbSession
from app.models.audit_log import AuditLog
from app.schemas.user_settings import UserProfileUpdate, PasswordChange, NotificationPreferences

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserSettingsService:
    @staticmethod
    async def update_profile(db: AsyncSession, user_id: UUID, data: UserProfileUpdate) -> User:
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user: raise HTTPException(404, "User not found")
        
        update_data = data.model_dump(exclude_unset=True)
        if "website" in update_data and update_data["website"] is not None:
            update_data["website"] = str(update_data["website"])
            
        for key, value in update_data.items():
            setattr(user, key, value)
            
        # Audit Log
        db.add(AuditLog(user_id=user.id, action="profile_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def change_password(db: AsyncSession, user_id: UUID, data: PasswordChange):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not pwd_context.verify(data.current_password, user.password_hash):
            raise HTTPException(400, "Incorrect current password")
            
        # Complexity check
        pwd = data.new_password
        if not re.match(r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$', pwd):
            raise HTTPException(400, "Password does not meet complexity requirements (Min 8, Upper, Lower, Number, Special)")
            
        user.password_hash = pwd_context.hash(pwd)
        user.password_changed_at = datetime.now(timezone.utc)
        
        # Revoke all sessions on password change for security
        await db.execute(delete(DbSession).filter(DbSession.user_id == user_id))
        
        db.add(AuditLog(user_id=user.id, action="password_changed", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"message": "Password updated successfully"}

    @staticmethod
    async def upload_avatar(db: AsyncSession, user_id: UUID, file: UploadFile):
        if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
            raise HTTPException(400, "Invalid file type. Only JPG, PNG, WEBP allowed.")
            
        # In a real app, upload to S3. For local, we save to public/avatars
        upload_dir = "public/avatars"
        os.makedirs(upload_dir, exist_ok=True)
        
        ext = file.filename.split('.')[-1]
        filename = f"{user_id}_{datetime.now().timestamp()}.{ext}"
        filepath = os.path.join(upload_dir, filename)
        
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        url = f"/static/avatars/{filename}"
        
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        user.avatar_url = url
        
        db.add(AuditLog(user_id=user.id, action="avatar_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"avatar_url": url}

    @staticmethod
    async def update_notifications(db: AsyncSession, user_id: UUID, data: NotificationPreferences):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        
        user.preferences = data.model_dump()
        
        db.add(AuditLog(user_id=user.id, action="notifications_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return user

    @staticmethod
    async def delete_account(db: AsyncSession, user_id: UUID):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        
        # Soft Delete
        user.deleted_at = datetime.now(timezone.utc)
        user.is_active = False
        user.email = f"deleted_{user.id}@deleted.com" # Anonymize
        
        # Revoke Sessions
        await db.execute(delete(DbSession).filter(DbSession.user_id == user_id))
        
        db.add(AuditLog(user_id=user.id, action="account_deleted", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"message": "Account scheduled for deletion"}
        
    @staticmethod
    async def export_data(db: AsyncSession, user_id: UUID):
        # Aggregate data
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        
        return {
            "profile": {
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "preferences": user.preferences
            },
            "export_date": datetime.now(timezone.utc).isoformat()
        }

user_settings_service = UserSettingsService()
