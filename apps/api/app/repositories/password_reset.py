from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.password_reset import PasswordReset
from app.repositories.base import CRUDBase

class RepositoryPasswordReset(CRUDBase[PasswordReset]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[PasswordReset]:
        result = await db.execute(
            select(PasswordReset).filter(PasswordReset.token_hash == token_hash, PasswordReset.used_at == None)
        )
        return result.scalars().first()

password_reset_repo = RepositoryPasswordReset(PasswordReset)
