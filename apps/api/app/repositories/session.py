from datetime import datetime, timezone
from typing import Optional, List
from uuid import UUID
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.session import Session
from app.repositories.base import CRUDBase


class RepositorySession(CRUDBase[Session]):
    async def get_active_by_id(self, db: AsyncSession, *, session_id: UUID) -> Optional[Session]:
        result = await db.execute(
            select(Session).filter(Session.id == session_id, Session.revoked_at.is_(None))
        )
        return result.scalars().first()

    async def get_active_for_user(self, db: AsyncSession, *, user_id: UUID) -> List[Session]:
        result = await db.execute(
            select(Session)
            .filter(Session.user_id == user_id, Session.revoked_at.is_(None))
            .order_by(Session.created_at.desc())
        )
        return list(result.scalars().all())

    async def revoke_session(self, db: AsyncSession, *, session_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(Session)
            .where(Session.id == session_id, Session.revoked_at.is_(None))
            .values(revoked_at=now)
        )

    async def revoke_all_for_user(self, db: AsyncSession, *, user_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(Session)
            .where(Session.user_id == user_id, Session.revoked_at.is_(None))
            .values(revoked_at=now)
        )


session_repo = RepositorySession(Session)
