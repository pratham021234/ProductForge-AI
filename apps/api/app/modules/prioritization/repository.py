import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.prioritization.models import FeaturePrioritization
from app.modules.prioritization.schemas import FeaturePrioritizationCreate, FeaturePrioritizationUpdate

class FeaturePrioritizationRepository:
    def get(self, db: Session, id: uuid.UUID) -> Optional[FeaturePrioritization]:
        stmt = select(FeaturePrioritization).where(FeaturePrioritization.id == id)
        return db.execute(stmt).scalars().first()
        
    def get_by_feature(self, db: Session, feature_id: uuid.UUID) -> Optional[FeaturePrioritization]:
        stmt = select(FeaturePrioritization).where(FeaturePrioritization.feature_id == feature_id)
        return db.execute(stmt).scalars().first()

    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[FeaturePrioritization]:
        stmt = select(FeaturePrioritization).where(FeaturePrioritization.project_id == project_id).order_by(FeaturePrioritization.priority_rank.asc())
        return list(db.execute(stmt).scalars().all())

    def create(self, db: Session, obj_in: FeaturePrioritizationCreate) -> FeaturePrioritization:
        db_obj = FeaturePrioritization(**obj_in.model_dump())
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: FeaturePrioritization, obj_in: FeaturePrioritizationUpdate) -> FeaturePrioritization:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(FeaturePrioritization).where(FeaturePrioritization.id == id)
        db.execute(stmt)
        db.commit()
        
    def delete_by_project(self, db: Session, project_id: uuid.UUID) -> None:
        stmt = delete(FeaturePrioritization).where(FeaturePrioritization.project_id == project_id)
        db.execute(stmt)
        db.commit()

feature_prioritization_repository = FeaturePrioritizationRepository()
