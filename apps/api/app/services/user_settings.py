import os
import re
import uuid
from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException, UploadFile
from app.services.password import password_service
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.audit_log import AuditLog
from app.models.user import User
from app.repositories.refresh_token import refresh_token_repo
from app.repositories.session import session_repo
from app.schemas.user_settings import NotificationPreferences, PasswordChange, UserProfileUpdate

ALLOWED_AVATAR_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}
MAX_AVATAR_BYTES = 2 * 1024 * 1024  # 2 MB


class UserSettingsService:
    @staticmethod
    async def update_profile(db: AsyncSession, user_id: UUID, data: UserProfileUpdate) -> User:
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(404, "User not found")

        update_data = data.model_dump(exclude_unset=True)
        if "website" in update_data and update_data["website"] is not None:
            update_data["website"] = str(update_data["website"])

        for key, value in update_data.items():
            setattr(user, key, value)

        db.add(AuditLog(user_id=user.id, action="profile_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def change_password(db: AsyncSession, user_id: UUID, data: PasswordChange):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(404, "User not found")

        if not password_service.verify_password(data.current_password, user.password_hash):
            raise HTTPException(400, "Incorrect current password")

        if not password_service.validate_strength(data.new_password):
            raise HTTPException(
                400,
                "Password does not meet complexity requirements (Min 8, Upper, Lower, Number, Special)",
            )

        user.password_hash = password_service.get_password_hash(data.new_password)
        user.password_changed_at = datetime.now(timezone.utc)

        # Revoke all sessions and refresh tokens on password change
        await session_repo.revoke_all_for_user(db, user_id=user_id)
        await refresh_token_repo.revoke_all_for_user(db, user_id=user_id)

        db.add(AuditLog(user_id=user.id, action="password_changed", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"message": "Password updated successfully"}

    @staticmethod
    async def upload_avatar(db: AsyncSession, user_id: UUID, file: UploadFile):
        if file.content_type not in ALLOWED_AVATAR_TYPES:
            raise HTTPException(400, "Invalid file type. Only JPG, PNG, WEBP allowed.")

        content = await file.read(MAX_AVATAR_BYTES + 1)
        if len(content) > MAX_AVATAR_BYTES:
            raise HTTPException(400, "Avatar file exceeds maximum size of 2MB.")

        upload_dir = os.path.abspath(settings.AVATAR_UPLOAD_DIR)
        os.makedirs(upload_dir, exist_ok=True)

        ext = ALLOWED_AVATAR_TYPES[file.content_type]
        filename = f"{user_id}_{uuid.uuid4().hex}.{ext}"
        filepath = os.path.join(upload_dir, filename)

        with open(filepath, "wb") as buffer:
            buffer.write(content)

        url = f"/static/avatars/{filename}"

        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(404, "User not found")
        user.avatar_url = url

        db.add(AuditLog(user_id=user.id, action="avatar_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"avatar_url": url}

    @staticmethod
    async def update_notifications(db: AsyncSession, user_id: UUID, data: NotificationPreferences):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(404, "User not found")

        user.preferences = data.model_dump()

        db.add(AuditLog(user_id=user.id, action="notifications_updated", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def delete_account(db: AsyncSession, user_id: UUID):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or user.deleted_at is not None:
            raise HTTPException(404, "User not found")

        user.deleted_at = datetime.now(timezone.utc)
        user.is_active = False
        user.email = f"deleted_{user.id}@deleted.com"

        await session_repo.revoke_all_for_user(db, user_id=user_id)
        await refresh_token_repo.revoke_all_for_user(db, user_id=user_id)

        db.add(AuditLog(user_id=user.id, action="account_deleted", entity_type="user", entity_id=str(user.id)))
        await db.commit()
        return {"message": "Account scheduled for deletion"}

    @staticmethod
    async def export_data(db: AsyncSession, user_id: UUID):
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(404, "User not found")

        return {
            "profile": {
                "first_name": user.first_name,
                "last_name": user.last_name,
                "email": user.email,
                "preferences": user.preferences,
            },
            "export_date": datetime.now(timezone.utc).isoformat(),
        }


user_settings_service = UserSettingsService()
