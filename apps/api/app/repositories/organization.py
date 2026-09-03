from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.organization import Organization
from app.repositories.base import CRUDBase

class RepositoryOrganization(CRUDBase[Organization]):
    async def get_by_slug(self, db: AsyncSession, *, slug: str) -> Optional[Organization]:
        result = await db.execute(select(Organization).filter(Organization.slug == slug))
        return result.scalars().first()

organization_repo = RepositoryOrganization(Organization)
