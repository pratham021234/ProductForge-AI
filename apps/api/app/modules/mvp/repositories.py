import uuid
from typing import Optional, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.mvp.models import MVPPlan, FeatureGroup, Feature
from app.modules.mvp.schemas import MVPPlanCreate, MVPPlanUpdate, FeatureGroupCreate, FeatureGroupUpdate, FeatureCreate, FeatureUpdate

class MVPPlanRepository:
    def get(self, db: Session, id: uuid.UUID) -> Optional[MVPPlan]:
        stmt = select(MVPPlan).options(
            selectinload(MVPPlan.feature_groups).selectinload(FeatureGroup.features)
        ).where(MVPPlan.id == id)
        return db.execute(stmt).scalars().first()

    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[MVPPlan]:
        stmt = select(MVPPlan).options(
            selectinload(MVPPlan.feature_groups).selectinload(FeatureGroup.features)
        ).where(MVPPlan.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, organization_id: uuid.UUID, user_id: uuid.UUID, obj_in: MVPPlanCreate) -> MVPPlan:
        db_obj = MVPPlan(
            **obj_in.model_dump(),
            organization_id=organization_id,
            created_by=user_id
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: MVPPlan, obj_in: MVPPlanUpdate) -> MVPPlan:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(MVPPlan).where(MVPPlan.id == id)
        db.execute(stmt)
        db.commit()


class FeatureGroupRepository:
    def get(self, db: Session, id: uuid.UUID) -> Optional[FeatureGroup]:
        stmt = select(FeatureGroup).where(FeatureGroup.id == id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, mvp_plan_id: uuid.UUID, obj_in: FeatureGroupCreate) -> FeatureGroup:
        db_obj = FeatureGroup(**obj_in.model_dump(), mvp_plan_id=mvp_plan_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: FeatureGroup, obj_in: FeatureGroupUpdate) -> FeatureGroup:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(FeatureGroup).where(FeatureGroup.id == id)
        db.execute(stmt)
        db.commit()


class FeatureRepository:
    def get(self, db: Session, id: uuid.UUID) -> Optional[Feature]:
        stmt = select(Feature).where(Feature.id == id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, mvp_plan_id: uuid.UUID, feature_group_id: uuid.UUID, obj_in: FeatureCreate) -> Feature:
        db_obj = Feature(**obj_in.model_dump(), mvp_plan_id=mvp_plan_id, feature_group_id=feature_group_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Feature, obj_in: FeatureUpdate) -> Feature:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(Feature).where(Feature.id == id)
        db.execute(stmt)
        db.commit()

mvp_plan_repository = MVPPlanRepository()
feature_group_repository = FeatureGroupRepository()
feature_repository = FeatureRepository()
