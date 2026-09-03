import uuid
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.modules.research_intelligence.models import ResearchInsight
from app.modules.research_intelligence.schemas import ResearchInsightCreate

class ResearchInsightRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[ResearchInsight]:
        stmt = select(ResearchInsight).where(ResearchInsight.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def create_or_update(self, db: Session, project_id: uuid.UUID, obj_in: ResearchInsightCreate) -> ResearchInsight:
        db_obj = self.get_by_project(db, project_id)
        if not db_obj:
            db_obj = ResearchInsight(project_id=project_id)
            db.add(db_obj)

        for key, value in obj_in.model_dump().items():
            setattr(db_obj, key, value)
            
        db.commit()
        db.refresh(db_obj)
        return db_obj

research_insight_repository = ResearchInsightRepository()
