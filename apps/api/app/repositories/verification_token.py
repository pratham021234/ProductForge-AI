from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.verification_token import VerificationToken
from app.repositories.base import CRUDBase

class RepositoryVerificationToken(CRUDBase[VerificationToken]):
    async def get_by_token_hash(self, db: AsyncSession, *, token_hash: str) -> Optional[VerificationToken]:
        result = await db.execute(
            select(VerificationToken).filter(VerificationToken.token_hash == token_hash, VerificationToken.used_at == None)
        )
        return result.scalars().first()

verification_token_repo = RepositoryVerificationToken(VerificationToken)
