import uuid
from typing import Optional
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import select

from app.modules.journey_mapping.models import UserJourneyMap, UserJourneyStage, JourneyRecommendation
from app.modules.journey_mapping.schemas import UserJourneyMapCreate

class JourneyMappingRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[UserJourneyMap]:
        stmt = (
            select(UserJourneyMap)
            .options(
                joinedload(UserJourneyMap.stages),
                joinedload(UserJourneyMap.recommendations)
            )
            .where(UserJourneyMap.project_id == project_id)
        )
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, *, project_id: uuid.UUID, obj_in: UserJourneyMapCreate) -> UserJourneyMap:
        # Delete existing map if it exists
        existing = self.get_by_project(db, project_id)
        if existing:
            db.delete(existing)
            db.commit()

        # Create Map
        db_map = UserJourneyMap(
            project_id=project_id,
            title=obj_in.title,
            summary=obj_in.summary.model_dump() if obj_in.summary else None
        )
        db.add(db_map)
        db.flush() # flush to get db_map.id

        # Create Stages
        for stage_in in obj_in.stages:
            db_stage = UserJourneyStage(
                journey_map_id=db_map.id,
                stage_name=stage_in.stage_name,
                position=stage_in.position,
                goals=stage_in.goals,
                actions=stage_in.actions,
                pain_points=stage_in.pain_points,
                opportunities=stage_in.opportunities,
                emotional_state=stage_in.emotional_state.model_dump() if stage_in.emotional_state else None,
                friction_score=stage_in.friction_score
            )
            db.add(db_stage)

        # Create Recommendations
        for rec_in in obj_in.recommendations:
            db_rec = JourneyRecommendation(
                journey_map_id=db_map.id,
                category=rec_in.category,
                recommendation=rec_in.recommendation,
                priority=rec_in.priority
            )
            db.add(db_rec)

        db.commit()
        db.refresh(db_map)
        return db_map

journey_mapping_repository = JourneyMappingRepository()
