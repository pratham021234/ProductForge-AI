from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.repositories.membership import membership_repo
from app.repositories.organization import organization_repo
from app.repositories.audit_log import audit_log_repo

class MembershipService:
    @staticmethod
    async def remove_member(db: AsyncSession, org_id: UUID, user_id_to_remove: UUID, requester_id: UUID):
        membership = await membership_repo.get_by_user_and_org(db, user_id=user_id_to_remove, organization_id=org_id)
        if not membership:
            raise HTTPException(status_code=404, detail="Membership not found")
        
        if membership.role == "owner":
            raise HTTPException(status_code=400, detail="Cannot remove the owner")

        await membership_repo.remove(db, id=membership.id)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": requester_id,
            "organization_id": org_id,
            "action": "member_removed",
            "metadata_": {"removed_user_id": str(user_id_to_remove)}
        })
        return {"success": True}

    @staticmethod
    async def leave_organization(db: AsyncSession, org_id: UUID, user_id: UUID):
        membership = await membership_repo.get_by_user_and_org(db, user_id=user_id, organization_id=org_id)
        if not membership:
            raise HTTPException(status_code=404, detail="Membership not found")
        
        if membership.role == "owner":
            raise HTTPException(status_code=400, detail="Owner cannot leave without transferring ownership")

        await membership_repo.remove(db, id=membership.id)
        
        await audit_log_repo.create(db, obj_in={
            "user_id": user_id,
            "organization_id": org_id,
            "action": "member_left"
        })
        return {"success": True}

membership_service = MembershipService()
