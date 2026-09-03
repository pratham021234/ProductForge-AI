from typing import Optional, List
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.organization_invitation import OrganizationInvitation
from app.repositories.base import CRUDBase

class RepositoryOrganizationInvitation(CRUDBase[OrganizationInvitation]):
    async def get_by_token(self, db: AsyncSession, *, token: str) -> Optional[OrganizationInvitation]:
        result = await db.execute(select(OrganizationInvitation).filter(OrganizationInvitation.token == token))
        return result.scalars().first()

    async def get_by_org_and_email(self, db: AsyncSession, *, organization_id: UUID, email: str) -> Optional[OrganizationInvitation]:
        result = await db.execute(
            select(OrganizationInvitation).filter(
                OrganizationInvitation.organization_id == organization_id,
                OrganizationInvitation.email == email,
                OrganizationInvitation.status == "pending"
            )
        )
        return result.scalars().first()

    async def get_multi_by_org(self, db: AsyncSession, *, organization_id: UUID) -> List[OrganizationInvitation]:
        result = await db.execute(
            select(OrganizationInvitation).filter(OrganizationInvitation.organization_id == organization_id)
        )
        return result.scalars().all()

organization_invitation_repo = RepositoryOrganizationInvitation(OrganizationInvitation)
