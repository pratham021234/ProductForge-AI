import uuid
from typing import List, Optional
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.release_planning.models import ReleasePlan, Release, ReleaseFeature, Milestone, Sprint

class ReleasePlanRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[ReleasePlan]:
        stmt = select(ReleasePlan).options(
            selectinload(ReleasePlan.releases).selectinload(Release.features),
            selectinload(ReleasePlan.releases).selectinload(Release.sprints),
            selectinload(ReleasePlan.releases).selectinload(Release.milestones)
        ).where(ReleasePlan.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, title: str, description: str = "") -> ReleasePlan:
        db_obj = ReleasePlan(project_id=project_id, title=title, description=description)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(ReleasePlan).where(ReleasePlan.id == id)
        db.execute(stmt)
        db.commit()

class ReleaseRepository:
    def create(self, db: Session, release_plan_id: uuid.UUID, version: str, name: str, goal: str) -> Release:
        db_obj = Release(release_plan_id=release_plan_id, version=version, name=name, goal=goal)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

class ReleaseFeatureRepository:
    def create(self, db: Session, release_id: uuid.UUID, feature_id: uuid.UUID, priority_score: int, estimated_effort: str, sequence: int) -> ReleaseFeature:
        db_obj = ReleaseFeature(
            release_id=release_id, 
            feature_id=feature_id, 
            priority_score=priority_score, 
            estimated_effort=estimated_effort, 
            sequence=sequence
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

class MilestoneRepository:
    def create(self, db: Session, release_id: uuid.UUID, title: str, description: str) -> Milestone:
        db_obj = Milestone(release_id=release_id, title=title, description=description)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

class SprintRepository:
    def create(self, db: Session, release_id: uuid.UUID, sprint_number: int, title: str, duration_weeks: int, objective: str) -> Sprint:
        db_obj = Sprint(
            release_id=release_id, 
            sprint_number=sprint_number, 
            title=title, 
            duration_weeks=duration_weeks, 
            objective=objective
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

release_plan_repository = ReleasePlanRepository()
release_repository = ReleaseRepository()
release_feature_repository = ReleaseFeatureRepository()
milestone_repository = MilestoneRepository()
sprint_repository = SprintRepository()
