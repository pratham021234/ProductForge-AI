from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.dependencies.rbac import require_owner, require_admin, require_member
from app.schemas.organization import Organization, OrganizationCreate, OrganizationUpdate
from app.schemas.membership import Membership
from app.models.user import User
from app.services.organization import organization_service
from app.repositories.organization import organization_repo
from app.repositories.membership import membership_repo

router = APIRouter(prefix="/organizations", tags=["organizations"])

@router.post("", response_model=Organization)
async def create_organization(data: OrganizationCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await organization_service.create(db, data=data, user_id=current_user.id)

@router.get("", response_model=List[Organization])
async def list_user_organizations(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    memberships = await membership_repo.get_user_organizations(db, user_id=current_user.id)
    return [m.organization for m in memberships]

@router.get("/{organization_id}", response_model=Organization, dependencies=[Depends(require_member)])
async def get_organization(organization_id: UUID, db: AsyncSession = Depends(get_db)):
    return await organization_repo.get(db, id=organization_id)

@router.patch("/{organization_id}", response_model=Organization, dependencies=[Depends(require_admin)])
async def update_organization(organization_id: UUID, data: OrganizationUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await organization_service.update(db, org_id=organization_id, data=data, user_id=current_user.id)

@router.delete("/{organization_id}", dependencies=[Depends(require_owner)])
async def delete_organization(organization_id: UUID, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await organization_service.delete(db, org_id=organization_id, user_id=current_user.id)
