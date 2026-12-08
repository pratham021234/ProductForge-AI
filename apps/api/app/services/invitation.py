from uuid import UUID
import secrets
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.models.organization_invitation import OrganizationInvitation
from app.schemas.invitation import InvitationCreate
from app.repositories.organization import organization_repo
from app.repositories.organization_invitation import organization_invitation_repo
from app.repositories.membership import membership_repo
from app.repositories.user import user_repo
from app.repositories.audit_log import audit_log_repo
from app.services.email import email_service


def _ensure_aware_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class InvitationService:
    @staticmethod
    async def invite_member(
        db: AsyncSession, org_id: UUID, data: InvitationCreate, inviter_id: UUID
    ) -> OrganizationInvitation:
        normalized_email = data.email.strip().lower()
        user = await user_repo.get_by_email(db, email=normalized_email)
        if user:
            existing_member = await membership_repo.get_by_user_and_org(
                db, user_id=user.id, organization_id=org_id
            )
            if existing_member:
                raise HTTPException(status_code=400, detail="User is already a member")

        existing_inv = await organization_invitation_repo.get_by_org_and_email(
            db, organization_id=org_id, email=normalized_email
        )
        if existing_inv:
            raise HTTPException(status_code=400, detail="Invitation already sent")

        org = await organization_repo.get(db, id=org_id)
        org_name = org.name if org else "ProductForge AI Organization"

        token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)

        invitation = await organization_invitation_repo.create(
            db,
            obj_in={
                "organization_id": org_id,
                "email": normalized_email,
                "role": data.role,
                "token": token,
                "invited_by": inviter_id,
                "expires_at": expires_at,
                "status": "pending",
            },
        )

        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": inviter_id,
                "organization_id": org_id,
                "action": "member_invited",
                "metadata_": {"email": normalized_email, "role": data.role},
            },
        )
        await email_service.send_invitation_email(normalized_email, org_name, token)
        return invitation

    @staticmethod
    async def accept_invitation(db: AsyncSession, token: str, user_id: UUID):
        invitation = await organization_invitation_repo.get_by_token(db, token=token)
        if not invitation or invitation.status != "pending":
            raise HTTPException(status_code=400, detail="Invalid or expired invitation")

        if _ensure_aware_utc(invitation.expires_at) < datetime.now(timezone.utc):
            await organization_invitation_repo.update(db, db_obj=invitation, obj_in={"status": "expired"})
            raise HTTPException(status_code=400, detail="Invitation expired")

        user = await user_repo.get(db, id=user_id)
        if not user or user.email.strip().lower() != invitation.email.strip().lower():
            raise HTTPException(status_code=403, detail="Invitation does not match current user email")

        existing_member = await membership_repo.get_by_user_and_org(
            db, user_id=user_id, organization_id=invitation.organization_id
        )
        if not existing_member:
            await membership_repo.create(
                db,
                obj_in={
                    "user_id": user_id,
                    "organization_id": invitation.organization_id,
                    "role": invitation.role,
                    "invited_by": invitation.invited_by,
                },
            )

        await organization_invitation_repo.update(db, db_obj=invitation, obj_in={"status": "accepted"})
        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user_id,
                "organization_id": invitation.organization_id,
                "action": "member_joined",
                "metadata_": {"role": invitation.role},
            },
        )
        return {"success": True}

    @staticmethod
    async def reject_invitation(db: AsyncSession, token: str, user_id: UUID):
        invitation = await organization_invitation_repo.get_by_token(db, token=token)
        if not invitation or invitation.status != "pending":
            raise HTTPException(status_code=400, detail="Invalid or expired invitation")

        user = await user_repo.get(db, id=user_id)
        if not user or user.email.strip().lower() != invitation.email.strip().lower():
            raise HTTPException(status_code=403, detail="Invitation does not match current user email")

        await organization_invitation_repo.update(db, db_obj=invitation, obj_in={"status": "rejected"})
        await audit_log_repo.create(
            db,
            obj_in={
                "user_id": user_id,
                "organization_id": invitation.organization_id,
                "action": "invitation_rejected",
                "metadata_": {"invitation_id": str(invitation.id)},
            },
        )
        return {"success": True}


invitation_service = InvitationService()
