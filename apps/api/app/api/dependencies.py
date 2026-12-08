from dataclasses import dataclass
from typing import Callable, Optional, Sequence
from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.membership import Membership
from app.models.project import Project
from app.models.user import User
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo


@dataclass(frozen=True)
class ProjectAccessContext:
    """Authorized project context returned by `require_project_access`."""

    project: Project
    organization_id: UUID
    membership: Membership
    user: User
    role: str


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active or current_user.deleted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Inactive or deleted user",
        )
    return current_user


def require_project_access(
    allowed_roles: Optional[Sequence[str]] = ("owner", "admin", "member"),
    *,
    require_creator_for_member: bool = False,
) -> Callable[..., ProjectAccessContext]:
    """
    Centralized project authorization dependency.
    1. Authenticates current active, non-deleted user.
    2. Loads non-deleted project.
    3. Resolves owning organization.
    4. Verifies active organization membership.
    5. Returns 404 (not 403) if project does not exist OR user is not an org member,
       avoiding cross-tenant existence leaks.
    6. Enforces required organization role (403 on insufficient role within own org).
    """

    async def _dependency(
        project_id: UUID,
        db: AsyncSession = Depends(get_db),
        current_user: User = Depends(get_current_active_user),
    ) -> ProjectAccessContext:
        project = await project_repo.get(db, id=project_id)
        if not project or project.deleted_at is not None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

        membership = await membership_repo.get_by_user_and_org(
            db,
            user_id=current_user.id,
            organization_id=project.organization_id,
        )
        if not membership:
            # Uniform 404 prevents leaking existence of another organization's project
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

        if allowed_roles is not None and membership.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this project action",
            )

        if (
            require_creator_for_member
            and membership.role == "member"
            and project.created_by != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions to modify this project",
            )

        return ProjectAccessContext(
            project=project,
            organization_id=project.organization_id,
            membership=membership,
            user=current_user,
            role=membership.role,
        )

    return _dependency


require_project_read = require_project_access(("owner", "admin", "member"))
require_project_write = require_project_access(("owner", "admin", "member"))
require_project_admin = require_project_access(("owner", "admin"))
require_project_owner = require_project_access(("owner",))


async def get_project_with_access(
    ctx: ProjectAccessContext = Depends(require_project_read),
) -> Project:
    """Backward-compatible wrapper returning the authorized `Project`."""
    return ctx.project


__all__ = [
    "ProjectAccessContext",
    "get_db",
    "get_current_user",
    "get_current_active_user",
    "get_project_with_access",
    "require_project_access",
    "require_project_read",
    "require_project_write",
    "require_project_admin",
    "require_project_owner",
]
