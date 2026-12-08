import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
)
from app.models.user import User
from app.modules.mvp.models import Feature, FeatureGroup, MVPPlan
from app.modules.mvp.schemas import (
    FeatureCreate,
    FeatureGroupCreate,
    FeatureGroupResponse,
    FeatureGroupUpdate,
    FeatureResponse,
    FeatureUpdate,
    MVPPlanCreate,
    MVPPlanResponse,
    MVPPlanUpdate,
)
from app.modules.mvp.services import mvp_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(tags=["MVP Foundation"])


async def _org_for_project(db, project_id: uuid.UUID, user_id: uuid.UUID) -> uuid.UUID:
    project = await project_repo.get(db, id=project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Project not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Project not found")
    return project.organization_id


async def _org_for_mvp(db, mvp_id: uuid.UUID, user_id: uuid.UUID) -> uuid.UUID:
    res = await db.execute(select(MVPPlan).filter(MVPPlan.id == mvp_id))
    plan = res.scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="MVP plan not found")
    return await _org_for_project(db, plan.project_id, user_id)


async def _org_for_group(db, group_id: uuid.UUID, user_id: uuid.UUID) -> uuid.UUID:
    res = await db.execute(select(FeatureGroup).filter(FeatureGroup.id == group_id))
    group = res.scalars().first()
    if not group:
        raise HTTPException(status_code=404, detail="Feature group not found")
    return await _org_for_mvp(db, group.mvp_plan_id, user_id)


async def _org_for_feature(db, feature_id: uuid.UUID, user_id: uuid.UUID) -> uuid.UUID:
    res = await db.execute(select(Feature).filter(Feature.id == feature_id))
    feat = res.scalars().first()
    if not feat:
        raise HTTPException(status_code=404, detail="Feature not found")
    return await _org_for_group(db, feat.feature_group_id, user_id)


@router.post("/mvp", response_model=MVPPlanResponse)
async def create_mvp_plan(
    plan_in: MVPPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_project(db, plan_in.project_id, current_user.id)
    return mvp_service.create_mvp_plan(db, org_id, current_user.id, plan_in)


@router.get("/mvp/project/{project_id}", response_model=MVPPlanResponse)
def get_mvp_plan_by_project(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    return mvp_service.get_mvp_plan_by_project(db, ctx.project.id)


@router.put("/mvp/{id}", response_model=MVPPlanResponse)
async def update_mvp_plan(
    id: uuid.UUID,
    plan_in: MVPPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_mvp(db, id, current_user.id)
    return mvp_service.update_mvp_plan(db, id, org_id, plan_in)


@router.delete("/mvp/{id}")
async def delete_mvp_plan(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_mvp(db, id, current_user.id)
    return mvp_service.delete_mvp_plan(db, id, org_id)


@router.post("/mvp/{id}/groups", response_model=FeatureGroupResponse)
async def create_feature_group(
    id: uuid.UUID,
    group_in: FeatureGroupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_mvp(db, id, current_user.id)
    return mvp_service.create_feature_group(db, id, org_id, group_in)


@router.put("/groups/{id}", response_model=FeatureGroupResponse)
async def update_feature_group(
    id: uuid.UUID,
    group_in: FeatureGroupUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_group(db, id, current_user.id)
    return mvp_service.update_feature_group(db, id, org_id, group_in)


@router.delete("/groups/{id}")
async def delete_feature_group(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_group(db, id, current_user.id)
    return mvp_service.delete_feature_group(db, id, org_id)


@router.post("/groups/{id}/features", response_model=FeatureResponse)
async def create_feature(
    id: uuid.UUID,
    feature_in: FeatureCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_group(db, id, current_user.id)
    return mvp_service.create_feature(db, id, org_id, feature_in)


@router.put("/features/{id}", response_model=FeatureResponse)
async def update_feature(
    id: uuid.UUID,
    feature_in: FeatureUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_feature(db, id, current_user.id)
    return mvp_service.update_feature(db, id, org_id, feature_in)


@router.delete("/features/{id}")
async def delete_feature(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _org_for_feature(db, id, current_user.id)
    return mvp_service.delete_feature(db, id, org_id)
