from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.refresh_token import RefreshToken
from app.repositories.base import CRUDBase

class RepositoryRefreshToken(CRUDBase[RefreshToken]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[RefreshToken]:
        result = await db.execute(
            select(RefreshToken).filter(RefreshToken.token_hash == token_hash, RefreshToken.revoked_at == None)
        )
        return result.scalars().first()

refresh_token_repo = RepositoryRefreshToken(RefreshToken)
