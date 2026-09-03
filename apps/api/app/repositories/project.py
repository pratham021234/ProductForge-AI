from typing import Optional, List, Tuple
from uuid import UUID
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.project import Project
from app.repositories.base import CRUDBase

class RepositoryProject(CRUDBase[Project]):
    async def get_multi_by_org(
        self, 
        db: AsyncSession, 
        *, 
        organization_id: UUID,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        industry: Optional[str] = None,
        country: Optional[str] = None,
        status: Optional[str] = None,
        is_archived: Optional[bool] = None
    ) -> Tuple[List[Project], int]:
        
        query = select(Project).filter(
            Project.organization_id == organization_id,
            Project.deleted_at == None
        )

        if search:
            query = query.filter(Project.name.ilike(f"%{search}%"))
        if industry:
            query = query.filter(Project.industry == industry)
        if country:
            query = query.filter(Project.country == country)
        if status:
            query = query.filter(Project.status == status)
        if is_archived is not None:
            query = query.filter(Project.is_archived == is_archived)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0

        # Apply pagination and sorting
        query = query.order_by(Project.created_at.desc()).offset(skip).limit(limit)
        result = await db.execute(query)
        items = result.scalars().all()

        return items, total

    async def get_multi_by_organization(
        self,
        db: AsyncSession,
        *,
        organization_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[Project]:
        items, _ = await self.get_multi_by_org(db, organization_id=organization_id, skip=skip, limit=limit)
        return items

project_repo = RepositoryProject(Project)
