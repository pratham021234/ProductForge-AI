from datetime import datetime, timezone
from typing import Optional
from uuid import UUID
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.refresh_token import RefreshToken
from app.repositories.base import CRUDBase


class RepositoryRefreshToken(CRUDBase[RefreshToken]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[RefreshToken]:
        result = await db.execute(
            select(RefreshToken).filter(
                RefreshToken.token_hash == token_hash,
                RefreshToken.revoked_at.is_(None),
            )
        )
        return result.scalars().first()

    async def get_by_token_hash_any(self, db: AsyncSession, *, token_hash: str) -> Optional[RefreshToken]:
        """Fetch token regardless of revocation status (needed for reuse detection)."""
        result = await db.execute(
            select(RefreshToken).filter(RefreshToken.token_hash == token_hash)
        )
        return result.scalars().first()

    async def revoke_family(self, db: AsyncSession, *, family_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(RefreshToken)
            .where(RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None))
            .values(revoked_at=now)
        )

    async def revoke_all_for_user(self, db: AsyncSession, *, user_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(RefreshToken)
            .where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))
            .values(revoked_at=now)
        )

    async def revoke_by_session(self, db: AsyncSession, *, session_id: UUID) -> None:
        now = datetime.now(timezone.utc)
        await db.execute(
            update(RefreshToken)
            .where(RefreshToken.session_id == session_id, RefreshToken.revoked_at.is_(None))
            .values(revoked_at=now)
        )


refresh_token_repo = RepositoryRefreshToken(RefreshToken)
