from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.dependencies.rbac import require_admin
from app.schemas.invitation import Invitation, InvitationCreate
from app.models.user import User
from app.services.invitation import invitation_service

router = APIRouter(tags=["invitations"])


@router.post("/organizations/{organization_id}/invite", response_model=Invitation, dependencies=[Depends(require_admin)])
async def invite_member(
    organization_id: UUID,
    data: InvitationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await invitation_service.invite_member(db, org_id=organization_id, data=data, inviter_id=current_user.id)


@router.post("/invitations/{token}/accept")
async def accept_invitation(
    token: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await invitation_service.accept_invitation(db, token=token, user_id=current_user.id)


@router.post("/invitations/{token}/reject")
async def reject_invitation(
    token: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await invitation_service.reject_invitation(db, token=token, user_id=current_user.id)
