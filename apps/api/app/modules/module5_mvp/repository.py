import uuid
from typing import List, Optional
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.module5_mvp.models import Module5MVPPlan, Module5FeatureCandidate, Module5FeaturePriority

class Module5MVPRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[Module5MVPPlan]:
        stmt = select(Module5MVPPlan).options(
            selectinload(Module5MVPPlan.feature_candidates).selectinload(Module5FeatureCandidate.priority)
        ).where(Module5MVPPlan.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def get(self, db: Session, id: uuid.UUID) -> Optional[Module5MVPPlan]:
        stmt = select(Module5MVPPlan).options(
            selectinload(Module5MVPPlan.feature_candidates).selectinload(Module5FeatureCandidate.priority)
        ).where(Module5MVPPlan.id == id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, title: str, description: str = "") -> Module5MVPPlan:
        db_obj = Module5MVPPlan(
            project_id=project_id, 
            title=title, 
            description=description
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, db_obj: Module5MVPPlan, **kwargs) -> Module5MVPPlan:
        for key, value in kwargs.items():
            if value is not None:
                setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(Module5MVPPlan).where(Module5MVPPlan.id == id)
        db.execute(stmt)
        db.commit()

class Module5FeatureRepository:
    def create(self, db: Session, mvp_plan_id: uuid.UUID, name: str, category: str, moscow_category: str) -> Module5FeatureCandidate:
        # Create Feature Candidate
        db_obj = Module5FeatureCandidate(
            mvp_plan_id=mvp_plan_id,
            name=name,
            category=category,
            source="Manual"
        )
        db.add(db_obj)
        db.flush()
        
        # Create Priority directly linked
        priority_obj = Module5FeaturePriority(
            feature_candidate_id=db_obj.id,
            moscow_category=moscow_category
        )
        db.add(priority_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

module5_mvp_repository = Module5MVPRepository()
module5_feature_repository = Module5FeatureRepository()
