from typing import Optional, List
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.membership import Membership
from app.repositories.base import CRUDBase

class RepositoryMembership(CRUDBase[Membership]):
    async def get_by_user_and_org(self, db: AsyncSession, *, user_id: UUID, organization_id: UUID) -> Optional[Membership]:
        result = await db.execute(
            select(Membership)
            .filter(Membership.user_id == user_id, Membership.organization_id == organization_id)
        )
        return result.scalars().first()

    async def get_user_organizations(self, db: AsyncSession, *, user_id: UUID) -> List[Membership]:
        result = await db.execute(
            select(Membership)
            .options(joinedload(Membership.organization))
            .filter(Membership.user_id == user_id)
        )
        return result.scalars().all()

    async def get_multi_by_organization_with_users(self, db: AsyncSession, *, organization_id: UUID) -> List[Membership]:
        result = await db.execute(
            select(Membership)
            .options(joinedload(Membership.user))
            .filter(Membership.organization_id == organization_id)
            .order_by(Membership.joined_at.asc())
        )
        return list(result.scalars().all())

membership_repo = RepositoryMembership(Membership)
