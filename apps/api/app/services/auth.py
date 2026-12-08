from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.core.config import settings
from app.models.user import User
from app.models.session import Session
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    VerifyEmailRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.schemas.token import TokenResponse
from app.services.password import password_service
from app.services.token import token_service
from app.services.email import email_service
from app.repositories.user import user_repo
from app.repositories.session import session_repo
from app.repositories.refresh_token import refresh_token_repo
from app.repositories.verification_token import verification_token_repo
from app.repositories.password_reset import password_reset_repo
from app.repositories.audit_log import audit_log_repo


def _ensure_aware_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class AuthService:
    @staticmethod
    async def register(db: AsyncSession, data: RegisterRequest) -> User:
        normalized_email = data.email.strip().lower()
        existing = await user_repo.get_by_email(db, email=normalized_email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        if not password_service.validate_strength(data.password):
            raise HTTPException(
                status_code=400,
                detail="Password does not meet strength requirements",
            )

        user_in = {
            "first_name": data.first_name.strip(),
            "last_name": data.last_name.strip(),
            "email": normalized_email,
            "password_hash": password_service.get_password_hash(data.password),
            "is_active": True,
            "is_verified": False,
        }

        user = await user_repo.create(db, obj_in=user_in)
        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "registration",
                "entity_type": "user",
                "entity_id": str(user.id),
            },
        )

        raw_token = token_service.generate_opaque_token()
        expires_at = datetime.now(timezone.utc) + timedelta(
            hours=settings.EMAIL_VERIFICATION_EXPIRE_HOURS
        )
        await verification_token_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "token_hash": token_service.hash_token(raw_token),
                "expires_at": expires_at,
            },
        )

        await email_service.send_verification_email(user.email, raw_token)
        return user

    @staticmethod
    async def verify_email(db: AsyncSession, data: VerifyEmailRequest) -> dict:
        token_hash = token_service.hash_token(data.token)
        record = await verification_token_repo.get_by_token_hash_any(db, token_hash=token_hash)

        if not record:
            raise HTTPException(status_code=400, detail="Invalid verification token")

        if record.used_at is not None:
            raise HTTPException(status_code=400, detail="Verification token has already been used")

        now = datetime.now(timezone.utc)
        if _ensure_aware_utc(record.expires_at) <= now:
            raise HTTPException(status_code=400, detail="Verification token has expired")

        user = await user_repo.get(db, id=record.user_id)
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(status_code=400, detail="Invalid verification token")

        record.used_at = now
        user.is_verified = True
        await verification_token_repo.invalidate_unused_for_user(db, user_id=user.id)
        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "email_verified",
                "entity_type": "user",
                "entity_id": str(user.id),
            },
        )
        await db.commit()
        return {"message": "Email verified successfully"}

    @staticmethod
    async def resend_verification(db: AsyncSession, email: str) -> dict:
        normalized_email = email.strip().lower()
        user = await user_repo.get_by_email(db, email=normalized_email)
        delivery_sent = False

        if user and user.is_active and user.deleted_at is None and not user.is_verified:
            await verification_token_repo.invalidate_unused_for_user(db, user_id=user.id)
            raw_token = token_service.generate_opaque_token()
            expires_at = datetime.now(timezone.utc) + timedelta(
                hours=settings.EMAIL_VERIFICATION_EXPIRE_HOURS
            )
            await verification_token_repo.create(
                db,
                obj_in={
                    "user_id": user.id,
                    "token_hash": token_service.hash_token(raw_token),
                    "expires_at": expires_at,
                },
            )
            delivery = await email_service.send_verification_email(user.email, raw_token)
            delivery_sent = delivery.sent
            await audit_log_repo.create(
                db,
                obj_in={
                    "user_id": user.id,
                    "action": "verification_resent",
                    "entity_type": "user",
                    "entity_id": str(user.id),
                },
            )

        return {
            "message": "If an unverified account exists for that email, a verification link has been prepared.",
            "email_dispatched": delivery_sent,
        }

    @staticmethod
    async def login(
        db: AsyncSession, data: LoginRequest, ip_address: str, user_agent: str
    ) -> TokenResponse:
        user = await user_repo.get_by_email(db, email=data.email.strip().lower())
        if not user or not password_service.verify_password(data.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )

        if not user.is_active or user.deleted_at is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is inactive or deleted",
            )

        if not user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Email address is not verified",
            )

        now = datetime.now(timezone.utc)
        session = await session_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "ip_address": ip_address,
                "user_agent": user_agent,
                "last_activity_at": now,
            },
        )

        family_id = uuid.uuid4()
        access_token = token_service.create_access_token(
            subject=str(user.id),
            session_id=str(session.id),
        )
        refresh_token_plain = token_service.create_refresh_token(
            subject=str(user.id),
            session_id=str(session.id),
            family_id=str(family_id),
        )

        await refresh_token_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "session_id": session.id,
                "family_id": family_id,
                "token_hash": token_service.hash_token(refresh_token_plain),
                "expires_at": now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            },
        )

        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "login",
                "entity_type": "session",
                "entity_id": str(session.id),
                "ip_address": ip_address,
                "user_agent": user_agent,
            },
        )
        user.last_login_at = now
        await db.commit()

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token_plain,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            token_type="Bearer",
        )

    @staticmethod
    async def refresh(
        db: AsyncSession, refresh_token_plain: str, ip_address: str, user_agent: str
    ) -> TokenResponse:
        payload = token_service.decode_token(refresh_token_plain)
        if not payload or payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        token_hash = token_service.hash_token(refresh_token_plain)
        stored = await refresh_token_repo.get_by_token_hash_any(db, token_hash=token_hash)
        if not stored:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )

        now = datetime.now(timezone.utc)

        # Reuse detection: revoked refresh token presented again -> compromise!
        if stored.revoked_at is not None:
            if stored.family_id:
                await refresh_token_repo.revoke_family(db, family_id=stored.family_id)
            else:
                await refresh_token_repo.revoke_all_for_user(db, user_id=stored.user_id)
            if stored.session_id:
                await session_repo.revoke_session(db, session_id=stored.session_id)
            await audit_log_repo.create(
                db,
                obj_in={
                    "user_id": stored.user_id,
                    "action": "refresh_token_reuse_detected",
                    "entity_type": "refresh_token",
                    "entity_id": str(stored.id),
                    "ip_address": ip_address,
                    "user_agent": user_agent,
                },
            )
            await db.commit()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token reuse detected; session revoked",
            )

        if _ensure_aware_utc(stored.expires_at) <= now:
            stored.revoked_at = now
            await db.commit()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token has expired",
            )

        user = await user_repo.get(db, id=stored.user_id)
        if not user or not user.is_active or user.deleted_at is not None:
            stored.revoked_at = now
            await db.commit()
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account is inactive or deleted",
            )

        if stored.session_id:
            session = await session_repo.get_active_by_id(db, session_id=stored.session_id)
            if not session:
                stored.revoked_at = now
                await db.commit()
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Session has been revoked",
                )
            session.last_activity_at = now

        family_id = stored.family_id or uuid.uuid4()
        new_access = token_service.create_access_token(
            subject=str(user.id),
            session_id=str(stored.session_id) if stored.session_id else None,
        )
        new_refresh_plain = token_service.create_refresh_token(
            subject=str(user.id),
            session_id=str(stored.session_id) if stored.session_id else None,
            family_id=str(family_id),
        )

        new_refresh_record = await refresh_token_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "session_id": stored.session_id,
                "family_id": family_id,
                "token_hash": token_service.hash_token(new_refresh_plain),
                "expires_at": now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            },
        )
        stored.revoked_at = now
        stored.replaced_by_id = new_refresh_record.id

        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "token_refreshed",
                "entity_type": "session",
                "entity_id": str(stored.session_id) if stored.session_id else None,
                "ip_address": ip_address,
                "user_agent": user_agent,
            },
        )
        await db.commit()

        return TokenResponse(
            access_token=new_access,
            refresh_token=new_refresh_plain,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            token_type="Bearer",
        )

    @staticmethod
    async def logout(
        db: AsyncSession,
        *,
        user: User,
        refresh_token_plain: Optional[str] = None,
        session_id: Optional[uuid.UUID] = None,
    ) -> dict:
        if refresh_token_plain:
            stored = await refresh_token_repo.get_by_token_hash(
                db, token_hash=token_service.hash_token(refresh_token_plain)
            )
            if stored and stored.user_id == user.id:
                stored.revoked_at = datetime.now(timezone.utc)
                if stored.session_id and session_id is None:
                    session_id = stored.session_id

        if session_id:
            session = await session_repo.get_active_by_id(db, session_id=session_id)
            if session and session.user_id == user.id:
                await session_repo.revoke_session(db, session_id=session_id)
                await refresh_token_repo.revoke_by_session(db, session_id=session_id)

        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "logout",
                "entity_type": "session",
                "entity_id": str(session_id) if session_id else None,
            },
        )
        await db.commit()
        return {"message": "Logged out successfully"}

    @staticmethod
    async def forgot_password(db: AsyncSession, data: ForgotPasswordRequest) -> dict:
        normalized_email = data.email.strip().lower()
        user = await user_repo.get_by_email(db, email=normalized_email)
        delivery_sent = False

        if user and user.is_active and user.deleted_at is None:
            await password_reset_repo.invalidate_unused_for_user(db, user_id=user.id)
            raw_token = token_service.generate_opaque_token()
            expires_at = datetime.now(timezone.utc) + timedelta(
                minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES
            )
            await password_reset_repo.create(
                db,
                obj_in={
                    "user_id": user.id,
                    "token_hash": token_service.hash_token(raw_token),
                    "expires_at": expires_at,
                },
            )
            delivery = await email_service.send_password_reset_email(user.email, raw_token)
            delivery_sent = delivery.sent
            await audit_log_repo.create(
                db,
                obj_in={
                    "user_id": user.id,
                    "action": "password_reset_requested",
                    "entity_type": "user",
                    "entity_id": str(user.id),
                },
            )

        return {
            "message": "If an active account exists for that email, password reset instructions have been prepared.",
            "email_dispatched": delivery_sent,
        }

    @staticmethod
    async def reset_password(db: AsyncSession, data: ResetPasswordRequest) -> dict:
        token_hash = token_service.hash_token(data.token)
        record = await password_reset_repo.get_by_token_hash_any(db, token_hash=token_hash)
        if not record:
            raise HTTPException(status_code=400, detail="Invalid password reset token")

        if record.used_at is not None:
            raise HTTPException(status_code=400, detail="Password reset token has already been used")

        now = datetime.now(timezone.utc)
        if _ensure_aware_utc(record.expires_at) <= now:
            raise HTTPException(status_code=400, detail="Password reset token has expired")

        if not password_service.validate_strength(data.new_password):
            raise HTTPException(
                status_code=400,
                detail="Password does not meet strength requirements",
            )

        user = await user_repo.get(db, id=record.user_id)
        if not user or not user.is_active or user.deleted_at is not None:
            raise HTTPException(status_code=400, detail="Invalid password reset token")

        record.used_at = now
        user.password_hash = password_service.get_password_hash(data.new_password)
        user.password_changed_at = now

        await password_reset_repo.invalidate_unused_for_user(db, user_id=user.id)
        await refresh_token_repo.revoke_all_for_user(db, user_id=user.id)
        await session_repo.revoke_all_for_user(db, user_id=user.id)
        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user.id,
                "action": "password_reset_completed",
                "entity_type": "user",
                "entity_id": str(user.id),
            },
        )
        await db.commit()
        return {"message": "Password reset successfully"}


auth_service = AuthService()
