import uuid
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.modules.mvp.schemas import MVPPlanCreate, MVPPlanUpdate, FeatureGroupCreate, FeatureGroupUpdate, FeatureCreate, FeatureUpdate
from app.modules.mvp.repositories import mvp_plan_repository, feature_group_repository, feature_repository
from app.services.project import project_service

class MVPService:
    # --- MVP Plans ---
    def get_mvp_plan_by_project(self, db: Session, project_id: uuid.UUID) -> dict:
        plan = mvp_plan_repository.get_by_project(db, project_id)
        if not plan:
            raise HTTPException(status_code=404, detail="MVP Plan not found for this project")
        return plan

    def create_mvp_plan(self, db: Session, organization_id: uuid.UUID, user_id: uuid.UUID, plan_in: MVPPlanCreate) -> dict:
        # Check if project exists and belongs to org (via project_service)
        project = project_service.get_project(db, plan_in.project_id)
        if not project or project.organization_id != organization_id:
            raise HTTPException(status_code=403, detail="Not authorized or project not found")
            
        existing = mvp_plan_repository.get_by_project(db, plan_in.project_id)
        if existing:
            raise HTTPException(status_code=400, detail="MVP Plan already exists for this project")
            
        return mvp_plan_repository.create(db, organization_id, user_id, plan_in)

    def update_mvp_plan(self, db: Session, plan_id: uuid.UUID, organization_id: uuid.UUID, plan_in: MVPPlanUpdate) -> dict:
        plan = mvp_plan_repository.get(db, plan_id)
        if not plan or plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="MVP Plan not found")
        return mvp_plan_repository.update(db, plan, plan_in)

    def delete_mvp_plan(self, db: Session, plan_id: uuid.UUID, organization_id: uuid.UUID):
        plan = mvp_plan_repository.get(db, plan_id)
        if not plan or plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="MVP Plan not found")
        # Soft delete is requested, but for now we'll do hard delete via cascade or status update
        # Since status has 'archived', let's use that for soft delete.
        mvp_plan_repository.update(db, plan, MVPPlanUpdate(status="archived"))
        return {"success": True}

    # --- Feature Groups ---
    def create_feature_group(self, db: Session, mvp_plan_id: uuid.UUID, organization_id: uuid.UUID, group_in: FeatureGroupCreate) -> dict:
        plan = mvp_plan_repository.get(db, mvp_plan_id)
        if not plan or plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="MVP Plan not found")
            
        # Check uniqueness of name within plan
        for g in plan.feature_groups:
            if g.name.lower() == group_in.name.lower():
                raise HTTPException(status_code=400, detail="Feature group with this name already exists")
                
        return feature_group_repository.create(db, mvp_plan_id, group_in)
        
    def update_feature_group(self, db: Session, group_id: uuid.UUID, organization_id: uuid.UUID, group_in: FeatureGroupUpdate) -> dict:
        group = feature_group_repository.get(db, group_id)
        if not group or group.mvp_plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="Feature Group not found")
        return feature_group_repository.update(db, group, group_in)

    def delete_feature_group(self, db: Session, group_id: uuid.UUID, organization_id: uuid.UUID):
        group = feature_group_repository.get(db, group_id)
        if not group or group.mvp_plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="Feature Group not found")
        feature_group_repository.delete(db, group_id)
        return {"success": True}

    # --- Features ---
    def create_feature(self, db: Session, group_id: uuid.UUID, organization_id: uuid.UUID, feature_in: FeatureCreate) -> dict:
        group = feature_group_repository.get(db, group_id)
        if not group or group.mvp_plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="Feature Group not found")
        
        return feature_repository.create(db, group.mvp_plan_id, group_id, feature_in)
        
    def update_feature(self, db: Session, feature_id: uuid.UUID, organization_id: uuid.UUID, feature_in: FeatureUpdate) -> dict:
        feature = feature_repository.get(db, feature_id)
        if not feature or feature.feature_group.mvp_plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="Feature not found")
            
        if feature_in.feature_group_id and feature_in.feature_group_id != feature.feature_group_id:
            # Ensure the new group belongs to the same MVP plan
            new_group = feature_group_repository.get(db, feature_in.feature_group_id)
            if not new_group or new_group.mvp_plan_id != feature.mvp_plan_id:
                raise HTTPException(status_code=400, detail="Invalid Feature Group")
                
        return feature_repository.update(db, feature, feature_in)

    def delete_feature(self, db: Session, feature_id: uuid.UUID, organization_id: uuid.UUID):
        feature = feature_repository.get(db, feature_id)
        if not feature or feature.feature_group.mvp_plan.organization_id != organization_id:
            raise HTTPException(status_code=404, detail="Feature not found")
        feature_repository.delete(db, feature_id)
        return {"success": True}

mvp_service = MVPService()
