from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.dependencies.rbac import require_admin, require_member
from app.schemas.membership import Membership as MembershipSchema
from app.models.user import User
from app.services.membership import membership_service
from app.repositories.membership import membership_repo

router = APIRouter(prefix="/organizations/{organization_id}/members", tags=["memberships"])


@router.get("", response_model=List[MembershipSchema], dependencies=[Depends(require_member)])
async def list_members(organization_id: UUID, db: AsyncSession = Depends(get_db)):
    return await membership_repo.get_multi_by_organization_with_users(
        db, organization_id=organization_id
    )


@router.delete("/{member_id}", dependencies=[Depends(require_admin)])
async def remove_member(
    organization_id: UUID,
    member_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await membership_service.remove_member(
        db, org_id=organization_id, user_id_to_remove=member_id, requester_id=current_user.id
    )


@router.post("/leave", dependencies=[Depends(require_member)])
async def leave_organization(
    organization_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await membership_service.leave_organization(db, org_id=organization_id, user_id=current_user.id)
