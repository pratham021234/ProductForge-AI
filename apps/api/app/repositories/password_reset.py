from datetime import datetime, timezone
from typing import Optional
from uuid import UUID
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.password_reset import PasswordReset
from app.repositories.base import CRUDBase


class RepositoryPasswordReset(CRUDBase[PasswordReset]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[PasswordReset]:
        result = await db.execute(
            select(PasswordReset).filter(
                PasswordReset.token_hash == token_hash,
                PasswordReset.used_at.is_(None),
            )
        )
        return result.scalars().first()

    async def get_by_token_hash_any(self, db: AsyncSession, *, token_hash: str) -> Optional[PasswordReset]:
        result = await db.execute(
            select(PasswordReset).filter(PasswordReset.token_hash == token_hash)
        )
        return result.scalars().first()

    async def invalidate_unused_for_user(self, db: AsyncSession, *, user_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(PasswordReset)
            .where(PasswordReset.user_id == user_id, PasswordReset.used_at.is_(None))
            .values(used_at=now)
        )


password_reset_repo = RepositoryPasswordReset(PasswordReset)
