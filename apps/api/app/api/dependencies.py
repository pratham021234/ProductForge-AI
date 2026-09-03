from uuid import UUID
from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.repositories.project import project_repo
from app.models.user import User
from app.models.project import Project

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    return current_user

async def get_project_with_access(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Project:
    project = await project_repo.get(db, id=project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return project

__all__ = [
    "get_db",
    "get_current_user",
    "get_current_active_user",
    "get_project_with_access"
]
