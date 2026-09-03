from typing import List
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit_log import AuditLog
from app.repositories.base import CRUDBase

class RepositoryAuditLog(CRUDBase[AuditLog]):
    async def get_by_organization(self, db: AsyncSession, *, organization_id: UUID, skip: int = 0, limit: int = 100) -> List[AuditLog]:
        result = await db.execute(
            select(AuditLog)
            .filter(AuditLog.organization_id == organization_id)
            .order_by(AuditLog.created_at.desc())
            .offset(skip).limit(limit)
        )
        return result.scalars().all()

audit_log_repo = RepositoryAuditLog(AuditLog)
