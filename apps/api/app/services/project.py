from uuid import UUID
from typing import Tuple, List, Optional
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectStatus
from app.repositories.project import project_repo
from app.repositories.audit_log import audit_log_repo

class ProjectService:
    @staticmethod
    async def create_project(db: AsyncSession, data: ProjectCreate, organization_id: UUID, user_id: UUID) -> Project:
        project_in = data.model_dump()
        project_in.update({
            "organization_id": organization_id,
            "created_by": user_id,
            "updated_by": user_id,
            "is_archived": False
        })
        
        project = await project_repo.create(db, obj_in=project_in)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": organization_id,
            "action": "project_created",
            "entity_type": "project",
            "entity_id": str(project.id)
        })
        return project

    @staticmethod
    async def list_projects(
        db: AsyncSession, 
        organization_id: UUID, 
        page: int = 1, 
        size: int = 20,
        search: Optional[str] = None,
        industry: Optional[str] = None,
        country: Optional[str] = None,
        status: Optional[str] = None,
        is_archived: Optional[bool] = None
    ) -> Tuple[List[Project], int]:
        skip = (page - 1) * size
        return await project_repo.get_multi_by_org(
            db, 
            organization_id=organization_id, 
            skip=skip, 
            limit=size,
            search=search,
            industry=industry,
            country=country,
            status=status,
            is_archived=is_archived
        )

    @staticmethod
    async def get_project(db: AsyncSession, project_id: UUID) -> Project:
        project = await project_repo.get(db, id=project_id)
        if not project or project.deleted_at is not None:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    @staticmethod
    async def update_project(db: AsyncSession, project_id: UUID, data: ProjectUpdate, user_id: UUID) -> Project:
        project = await ProjectService.get_project(db, project_id)
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_by"] = user_id
        
        project = await project_repo.update(db, db_obj=project, obj_in=update_data)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": project.organization_id,
            "action": "project_updated",
            "entity_type": "project",
            "entity_id": str(project.id)
        })
        return project

    @staticmethod
    async def duplicate_project(db: AsyncSession, project_id: UUID, user_id: UUID) -> Project:
        original = await ProjectService.get_project(db, project_id)
        
        duplicated_in = {
            "name": f"{original.name} (Copy)",
            "description": original.description,
            "industry": original.industry,
            "country": original.country,
            "target_market": original.target_market,
            "status": "Draft",
            "organization_id": original.organization_id,
            "created_by": user_id,
            "updated_by": user_id,
            "is_archived": False
        }
        
        duplicated_project = await project_repo.create(db, obj_in=duplicated_in)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": original.organization_id,
            "action": "project_duplicated",
            "entity_type": "project",
            "entity_id": str(duplicated_project.id),
            "metadata_": {"original_id": str(original.id)}
        })
        return duplicated_project

    @staticmethod
    async def archive_project(db: AsyncSession, project_id: UUID, user_id: UUID) -> Project:
        project = await ProjectService.get_project(db, project_id)
        project = await project_repo.update(db, db_obj=project, obj_in={"is_archived": True, "status": "Archived", "updated_by": user_id})
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": project.organization_id,
            "action": "project_archived",
            "entity_type": "project",
            "entity_id": str(project.id)
        })
        return project

    @staticmethod
    async def restore_project(db: AsyncSession, project_id: UUID, user_id: UUID) -> Project:
        project = await ProjectService.get_project(db, project_id)
        project = await project_repo.update(db, db_obj=project, obj_in={"is_archived": False, "status": "Draft", "updated_by": user_id})
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": project.organization_id,
            "action": "project_restored",
            "entity_type": "project",
            "entity_id": str(project.id)
        })
        return project

    @staticmethod
    async def soft_delete_project(db: AsyncSession, project_id: UUID, user_id: UUID):
        project = await ProjectService.get_project(db, project_id)
        project = await project_repo.update(db, db_obj=project, obj_in={"deleted_at": datetime.now(timezone.utc), "updated_by": user_id})
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": project.organization_id,
            "action": "project_deleted",
            "entity_type": "project",
            "entity_id": str(project.id)
        })
        return {"success": True}

project_service = ProjectService()
