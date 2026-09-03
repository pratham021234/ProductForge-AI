from uuid import UUID
from fastapi import Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.user import User
from app.models.membership import Membership
from app.dependencies.auth import get_current_user
from app.repositories.membership import membership_repo

async def get_membership(
    organization_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Membership:
    membership = await membership_repo.get_by_user_and_org(db, user_id=current_user.id, organization_id=organization_id)
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this organization")
    return membership

def require_role(allowed_roles: list[str]):
    async def role_checker(membership: Membership = Depends(get_membership)) -> Membership:
        if membership.role not in allowed_roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return membership
    return role_checker

require_owner = require_role(["owner"])
require_admin = require_role(["owner", "admin"])
require_member = require_role(["owner", "admin", "member"])
