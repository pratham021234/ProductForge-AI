import uuid
import logging
import asyncio
from typing import List, Dict, Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session, selectinload
from fastapi import HTTPException

from app.modules.prioritization.models import FeaturePrioritization
from app.modules.prioritization.schemas import FeaturePrioritizationCreate, FeaturePrioritizationUpdate, FeaturePrioritizationResponse
from app.modules.prioritization.repository import feature_prioritization_repository
from app.modules.prioritization.scoring import scoring_engine
from app.modules.prioritization.agent import prioritization_agent

from app.models.project import Project
from app.modules.mvp.repositories import mvp_plan_repository

logger = logging.getLogger(__name__)

class PrioritizationService:
    def get_prioritization(self, db: Session, project_id: uuid.UUID) -> List[FeaturePrioritizationResponse]:
        records = feature_prioritization_repository.get_by_project(db, project_id)
        
        # Hydrate with feature names for the frontend
        responses = []
        for r in records:
            r_dict = FeaturePrioritizationResponse.model_validate(r)
            if r.feature:
                r_dict.feature_name = r.feature.title
            responses.append(r_dict)
            
        return responses

    async def generate_prioritization(self, db: Session, project_id: uuid.UUID) -> List[FeaturePrioritizationResponse]:
        # 1. Fetch the MVP Plan for the project to get all features
        mvp_plan = mvp_plan_repository.get_by_project(db, project_id)
        if not mvp_plan:
            raise HTTPException(status_code=404, detail="No MVP plan found for this project.")
            
        features = []
        for group in mvp_plan.feature_groups:
            features.extend(group.features)
            
        if not features:
            raise HTTPException(status_code=400, detail="No features found in the MVP plan to prioritize.")

        # 2. Get project context
        project = db.execute(select(Project).where(Project.id == project_id)).scalars().first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        context_data = f"Project: {project.name}\nDescription: {project.description}"

        # 3. Process each feature (doing this concurrently to speed it up)
        async def evaluate_single_feature(feature):
            feature_data = {
                "title": feature.title,
                "description": feature.description,
                "priority": feature.priority,
                "estimated_effort": feature.estimated_effort
            }
            evaluation = await prioritization_agent.evaluate_feature(feature_data, context_data)
            return feature.id, evaluation

        # Run AI evaluations concurrently
        tasks = [evaluate_single_feature(f) for f in features]
        results = await asyncio.gather(*tasks)
        
        # 4. Save/Update records and calculate scores
        records_to_rank = []
        for feature_id, eval_data in results:
            rice = scoring_engine.calculate_rice(eval_data.reach_score, eval_data.impact_score, eval_data.confidence_score, eval_data.effort_score)
            ice = scoring_engine.calculate_ice(eval_data.impact_score, eval_data.confidence_score, eval_data.ease_score)
            
            # Check if exists
            existing = feature_prioritization_repository.get_by_feature(db, feature_id)
            if existing:
                update_data = FeaturePrioritizationUpdate(
                    reach_score=eval_data.reach_score,
                    impact_score=eval_data.impact_score,
                    confidence_score=eval_data.confidence_score,
                    effort_score=eval_data.effort_score,
                    ease_score=eval_data.ease_score,
                    rice_score=rice,
                    ice_score=ice,
                    moscow_category=eval_data.moscow_category
                )
                record = feature_prioritization_repository.update(db, existing, update_data)
            else:
                create_data = FeaturePrioritizationCreate(
                    project_id=project_id,
                    feature_id=feature_id,
                    reach_score=eval_data.reach_score,
                    impact_score=eval_data.impact_score,
                    confidence_score=eval_data.confidence_score,
                    effort_score=eval_data.effort_score,
                    ease_score=eval_data.ease_score,
                    rice_score=rice,
                    ice_score=ice,
                    moscow_category=eval_data.moscow_category,
                    priority_rank=0 # temporary
                )
                record = feature_prioritization_repository.create(db, create_data)
                
            records_to_rank.append(record)

        # 5. Calculate Ranks
        self._rank_records(db, records_to_rank)

        return self.get_prioritization(db, project_id)

    def _rank_records(self, db: Session, records):
        # Sort primarily by RICE score descending
        records.sort(key=lambda x: x.rice_score, reverse=True)
        for index, record in enumerate(records):
            feature_prioritization_repository.update(db, record, FeaturePrioritizationUpdate(priority_rank=index + 1))

    async def recalculate(self, db: Session, project_id: uuid.UUID) -> List[FeaturePrioritizationResponse]:
        records = feature_prioritization_repository.get_by_project(db, project_id)
        if not records:
            return []
            
        for record in records:
            rice = scoring_engine.calculate_rice(record.reach_score, record.impact_score, record.confidence_score, record.effort_score)
            ice = scoring_engine.calculate_ice(record.impact_score, record.confidence_score, record.ease_score)
            feature_prioritization_repository.update(db, record, FeaturePrioritizationUpdate(rice_score=rice, ice_score=ice))
            
        self._rank_records(db, records)
        return self.get_prioritization(db, project_id)

    def update_feature_priority(self, db: Session, feature_id: uuid.UUID, update_data: FeaturePrioritizationUpdate) -> FeaturePrioritizationResponse:
        record = feature_prioritization_repository.get_by_feature(db, feature_id)
        if not record:
            raise HTTPException(status_code=404, detail="Prioritization record not found for this feature.")
            
        # Update values
        record = feature_prioritization_repository.update(db, record, update_data)
        
        # If core metrics changed, we might need to trigger recalculate, but for now we trust the client 
        # or we can automatically recalculate if any of the 5 base scores changed.
        base_changed = any([
            update_data.reach_score is not None,
            update_data.impact_score is not None,
            update_data.confidence_score is not None,
            update_data.effort_score is not None,
            update_data.ease_score is not None
        ])
        
        if base_changed:
            rice = scoring_engine.calculate_rice(record.reach_score, record.impact_score, record.confidence_score, record.effort_score)
            ice = scoring_engine.calculate_ice(record.impact_score, record.confidence_score, record.ease_score)
            record = feature_prioritization_repository.update(db, record, FeaturePrioritizationUpdate(rice_score=rice, ice_score=ice))

        # Re-fetch with feature name
        r_dict = FeaturePrioritizationResponse.model_validate(record)
        if record.feature:
            r_dict.feature_name = record.feature.title
            
        return r_dict

    async def update_feature_priority_async(
        self,
        db: AsyncSession,
        feature_id: uuid.UUID,
        update_data: FeaturePrioritizationUpdate,
    ) -> FeaturePrioritizationResponse:
        stmt = (
            select(FeaturePrioritization)
            .options(selectinload(FeaturePrioritization.feature))
            .where(FeaturePrioritization.feature_id == feature_id)
        )
        res = await db.execute(stmt)
        record = res.scalars().first()
        if not record:
            raise HTTPException(status_code=404, detail="Prioritization record not found for this feature.")

        for field, value in update_data.model_dump(exclude_unset=True).items():
            setattr(record, field, value)

        base_changed = any([
            update_data.reach_score is not None,
            update_data.impact_score is not None,
            update_data.confidence_score is not None,
            update_data.effort_score is not None,
            update_data.ease_score is not None,
        ])
        if base_changed:
            record.rice_score = scoring_engine.calculate_rice(
                record.reach_score, record.impact_score, record.confidence_score, record.effort_score
            )
            record.ice_score = scoring_engine.calculate_ice(
                record.impact_score, record.confidence_score, record.ease_score
            )

        feature_title = record.feature.title if record.feature else None
        await db.commit()
        await db.refresh(record)

        r_dict = FeaturePrioritizationResponse.model_validate(record)
        if feature_title is not None:
            r_dict.feature_name = feature_title
        return r_dict

prioritization_service = PrioritizationService()
