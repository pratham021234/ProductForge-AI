from datetime import datetime, timezone
from typing import Optional
from uuid import UUID
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.verification_token import VerificationToken
from app.repositories.base import CRUDBase


class RepositoryVerificationToken(CRUDBase[VerificationToken]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[VerificationToken]:
        result = await db.execute(
            select(VerificationToken).filter(
                VerificationToken.token_hash == token_hash,
                VerificationToken.used_at.is_(None),
            )
        )
        return result.scalars().first()

    async def get_by_token_hash_any(self, db: AsyncSession, *, token_hash: str) -> Optional[VerificationToken]:
        result = await db.execute(
            select(VerificationToken).filter(VerificationToken.token_hash == token_hash)
        )
        return result.scalars().first()

    async def invalidate_unused_for_user(self, db: AsyncSession, *, user_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(VerificationToken)
            .where(VerificationToken.user_id == user_id, VerificationToken.used_at.is_(None))
            .values(used_at=now)
        )


verification_token_repo = RepositoryVerificationToken(VerificationToken)
