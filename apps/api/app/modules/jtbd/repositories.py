import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.modules.jtbd.models import JTBDReport
from app.modules.jtbd.schemas import JTBDReportCreate, JTBDReportUpdate
from app.db.base_class import Base

class JTBDReportRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[JTBDReport]:
        stmt = select(JTBDReport).where(JTBDReport.project_id == project_id).order_by(JTBDReport.created_at.desc())
        return db.execute(stmt).scalars().first()
        
    def get_history_by_project(self, db: Session, project_id: uuid.UUID, limit: int = 10) -> List[JTBDReport]:
        stmt = select(JTBDReport).where(JTBDReport.project_id == project_id).order_by(JTBDReport.created_at.desc()).limit(limit)
        return list(db.execute(stmt).scalars().all())

    def create(self, db: Session, *, project_id: uuid.UUID, created_by: Optional[uuid.UUID], obj_in: JTBDReportCreate) -> JTBDReport:
        # Check if one already exists for this project, if so, delete it or just keep appending history
        # Let's keep history, but maybe we only want one active? The model says unique=True for project_id!
        # Ah, in models.py I put unique=True. Let me check that. If unique=True, we can only have one per project.
        # Let's delete existing if it exists, or update it.
        
        existing = self.get_by_project(db, project_id)
        if existing:
            db.delete(existing)
            db.commit()

        db_obj = JTBDReport(
            project_id=project_id,
            created_by=created_by,
            functional_jobs=obj_in.functional_jobs,
            emotional_jobs=obj_in.emotional_jobs,
            social_jobs=obj_in.social_jobs,
            pain_points=obj_in.pain_points,
            desired_outcomes=obj_in.desired_outcomes,
            alternatives=obj_in.alternatives,
            opportunities=obj_in.opportunities,
            recommendations=obj_in.recommendations,
            summary=obj_in.summary,
            generated_at=datetime.utcnow()
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, *, db_obj: JTBDReport, obj_in: JTBDReportUpdate) -> JTBDReport:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            if hasattr(db_obj, field):
                setattr(db_obj, field, update_data[field])
        
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, *, db_obj: JTBDReport) -> JTBDReport:
        db.delete(db_obj)
        db.commit()
        return db_obj

jtbd_repository = JTBDReportRepository()
