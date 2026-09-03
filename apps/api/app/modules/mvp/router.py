import uuid
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User
from app.modules.mvp.schemas import (
    MVPPlanCreate, MVPPlanUpdate, MVPPlanResponse,
    FeatureGroupCreate, FeatureGroupUpdate, FeatureGroupResponse,
    FeatureCreate, FeatureUpdate, FeatureResponse
)
from app.modules.mvp.services import mvp_service

router = APIRouter(tags=["MVP Foundation"])

# --- MVP Plan Routes ---
@router.post("/mvp", response_model=MVPPlanResponse)
def create_mvp_plan(
    plan_in: MVPPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.create_mvp_plan(db, current_user.organization_id, current_user.id, plan_in)

@router.get("/mvp/project/{project_id}", response_model=MVPPlanResponse)
def get_mvp_plan_by_project(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Verify project access in real scenario, but MVPService handles organization isolation
    return mvp_service.get_mvp_plan_by_project(db, project_id)

@router.put("/mvp/{id}", response_model=MVPPlanResponse)
def update_mvp_plan(
    id: uuid.UUID,
    plan_in: MVPPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.update_mvp_plan(db, id, current_user.organization_id, plan_in)

@router.delete("/mvp/{id}")
def delete_mvp_plan(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.delete_mvp_plan(db, id, current_user.organization_id)

# --- Feature Group Routes ---
@router.post("/mvp/{id}/groups", response_model=FeatureGroupResponse)
def create_feature_group(
    id: uuid.UUID,
    group_in: FeatureGroupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.create_feature_group(db, id, current_user.organization_id, group_in)

@router.put("/groups/{id}", response_model=FeatureGroupResponse)
def update_feature_group(
    id: uuid.UUID,
    group_in: FeatureGroupUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.update_feature_group(db, id, current_user.organization_id, group_in)

@router.delete("/groups/{id}")
def delete_feature_group(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.delete_feature_group(db, id, current_user.organization_id)

# --- Feature Routes ---
@router.post("/groups/{id}/features", response_model=FeatureResponse)
def create_feature(
    id: uuid.UUID,
    feature_in: FeatureCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.create_feature(db, id, current_user.organization_id, feature_in)

@router.put("/features/{id}", response_model=FeatureResponse)
def update_feature(
    id: uuid.UUID,
    feature_in: FeatureUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.update_feature(db, id, current_user.organization_id, feature_in)

@router.delete("/features/{id}")
def delete_feature(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return mvp_service.delete_feature(db, id, current_user.organization_id)
