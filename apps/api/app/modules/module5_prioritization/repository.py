import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.module5_prioritization.models import Module5FeaturePriority, Module5PriorityRun

class Module5PrioritizationRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[Module5FeaturePriority]:
        stmt = select(Module5FeaturePriority).where(Module5FeaturePriority.project_id == project_id).order_by(Module5FeaturePriority.priority_rank)
        return list(db.execute(stmt).scalars().all())

    def get_by_feature(self, db: Session, feature_id: uuid.UUID) -> Optional[Module5FeaturePriority]:
        stmt = select(Module5FeaturePriority).where(Module5FeaturePriority.feature_id == feature_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, feature_id: uuid.UUID, data: dict) -> Module5FeaturePriority:
        db_obj = Module5FeaturePriority(
            project_id=project_id,
            feature_id=feature_id,
            **data
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Module5FeaturePriority, **kwargs) -> Module5FeaturePriority:
        for key, value in kwargs.items():
            if value is not None:
                setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def clear_project_priorities(self, db: Session, project_id: uuid.UUID) -> None:
        stmt = delete(Module5FeaturePriority).where(Module5FeaturePriority.project_id == project_id)
        db.execute(stmt)
        db.commit()

class Module5PriorityRunRepository:
    def create(self, db: Session, project_id: uuid.UUID, total_features: int, generated_by: str, completed_at: str) -> Module5PriorityRun:
        db_obj = Module5PriorityRun(
            project_id=project_id,
            total_features=total_features,
            generated_by=generated_by,
            completed_at=completed_at
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_latest_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[Module5PriorityRun]:
        stmt = select(Module5PriorityRun).where(Module5PriorityRun.project_id == project_id).order_by(Module5PriorityRun.created_at.desc())
        return db.execute(stmt).scalars().first()

module5_prioritization_repository = Module5PrioritizationRepository()
module5_priority_repository = module5_prioritization_repository
module5_priority_run_repository = Module5PriorityRunRepository()
