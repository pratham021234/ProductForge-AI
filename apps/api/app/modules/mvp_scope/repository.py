import uuid
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.mvp_scope.models import MVPScope, ScopeFeatureDecision

class MVPScopeRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[MVPScope]:
        stmt = select(MVPScope).options(
            selectinload(MVPScope.decisions)
        ).where(MVPScope.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID) -> MVPScope:
        db_obj = MVPScope(project_id=project_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def update_insights(self, db: Session, db_obj: MVPScope, insights: Dict[str, Any], generated_at: str) -> MVPScope:
        db_obj.insights = insights
        db_obj.generated_at = generated_at
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(MVPScope).where(MVPScope.id == id)
        db.execute(stmt)
        db.commit()

class ScopeFeatureDecisionRepository:
    def create(self, db: Session, scope_id: uuid.UUID, feature_id: uuid.UUID, decision: str, reason: str, priority_score: int) -> ScopeFeatureDecision:
        db_obj = ScopeFeatureDecision(
            scope_id=scope_id,
            feature_id=feature_id,
            decision=decision,
            reason=reason,
            priority_score=priority_score
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_by_feature(self, db: Session, scope_id: uuid.UUID, feature_id: uuid.UUID) -> Optional[ScopeFeatureDecision]:
        stmt = select(ScopeFeatureDecision).where(
            ScopeFeatureDecision.scope_id == scope_id,
            ScopeFeatureDecision.feature_id == feature_id
        )
        return db.execute(stmt).scalars().first()
        
    def update(self, db: Session, db_obj: ScopeFeatureDecision, decision: str) -> ScopeFeatureDecision:
        db_obj.decision = decision
        db.commit()
        db.refresh(db_obj)
        return db_obj

mvp_scope_repository = MVPScopeRepository()
scope_feature_decision_repository = ScopeFeatureDecisionRepository()
