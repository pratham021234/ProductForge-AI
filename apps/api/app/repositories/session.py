from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.session import Session
from app.repositories.base import CRUDBase

class RepositorySession(CRUDBase[Session]):
    async def get_by_refresh_token(self, db: AsyncSession, *, refresh_token_hash: str) -> Optional[Session]:
        result = await db.execute(
            select(Session).filter(Session.refresh_token_hash == refresh_token_hash, Session.revoked == False)
        )
        return result.scalars().first()

session_repo = RepositorySession(Session)
