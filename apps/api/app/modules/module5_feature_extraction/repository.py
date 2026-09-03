import uuid
from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import select, delete

from app.modules.module5_feature_extraction.models import Module5ExtractedFeature
from app.modules.module5_feature_extraction.schemas import AgentFeatureOutput

class Module5FeatureExtractionRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> List[Module5ExtractedFeature]:
        stmt = select(Module5ExtractedFeature).where(Module5ExtractedFeature.project_id == project_id)
        return list(db.execute(stmt).scalars().all())

    def clear_project_features(self, db: Session, project_id: uuid.UUID) -> None:
        stmt = delete(Module5ExtractedFeature).where(Module5ExtractedFeature.project_id == project_id)
        db.execute(stmt)
        db.commit()

    def bulk_create(
        self, 
        db: Session, 
        project_id: uuid.UUID, 
        features: List[AgentFeatureOutput], 
        generated_by: str
    ) -> List[Module5ExtractedFeature]:
        db_features = []
        for feat in features:
            db_obj = Module5ExtractedFeature(
                project_id=project_id,
                name=feat.name,
                description=feat.description,
                problem_solved=feat.problem_solved,
                target_persona=feat.target_persona,
                category=feat.category,
                source_evidence=feat.source_evidence,
                generated_by=generated_by
            )
            db.add(db_obj)
            db_features.append(db_obj)
        db.commit()
        for f in db_features:
            db.refresh(f)
        return db_features

module5_feature_extraction_repository = Module5FeatureExtractionRepository()
module5_feature_repository = module5_feature_extraction_repository
