from uuid import UUID
import re
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.models.organization import Organization
from app.schemas.organization import OrganizationCreate, OrganizationUpdate
from app.repositories.organization import organization_repo
from app.repositories.membership import membership_repo
from app.repositories.audit_log import audit_log_repo

class OrganizationService:
    @staticmethod
    def _generate_slug(name: str) -> str:
        slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
        return slug

    @staticmethod
    async def create(db: AsyncSession, data: OrganizationCreate, user_id: UUID) -> Organization:
        slug = OrganizationService._generate_slug(data.name)
        # Check unique slug
        if await organization_repo.get_by_slug(db, slug=slug):
            slug = f"{slug}-{str(uuid.uuid4())[:8]}"

        org = await organization_repo.create(db, obj_in={
            "name": data.name,
            "slug": slug,
            "description": data.description,
            "logo_url": data.logo_url,
            "owner_id": user_id
        })

        # Add owner membership
        await membership_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": org.id,
            "role": "owner"
        })

        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": org.id,
            "action": "organization_created"
        })

        return org

    @staticmethod
    async def update(db: AsyncSession, org_id: UUID, data: OrganizationUpdate, user_id: UUID) -> Organization:
        org = await organization_repo.get(db, id=org_id)
        if not org:
            raise HTTPException(status_code=404, detail="Organization not found")
        
        org = await organization_repo.update(db, db_obj=org, obj_in=data)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": org.id,
            "action": "organization_updated"
        })
        return org

    @staticmethod
    async def delete(db: AsyncSession, org_id: UUID, user_id: UUID):
        org = await organization_repo.get(db, id=org_id)
        if not org:
            raise HTTPException(status_code=404, detail="Organization not found")
        
        await organization_repo.remove(db, id=org_id)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": org_id,
            "action": "organization_deleted"
        })
        return {"success": True}

organization_service = OrganizationService()
