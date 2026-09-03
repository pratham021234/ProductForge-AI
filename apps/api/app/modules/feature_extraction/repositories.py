import uuid
from typing import Optional
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, delete

from app.modules.feature_extraction.models import FeatureExtraction, ExtractedFeature
from app.modules.feature_extraction.schemas import FeatureOutputItem

class FeatureExtractionRepository:
    def get_by_project(self, db: Session, project_id: uuid.UUID) -> Optional[FeatureExtraction]:
        stmt = select(FeatureExtraction).options(
            selectinload(FeatureExtraction.features)
        ).where(FeatureExtraction.project_id == project_id)
        return db.execute(stmt).scalars().first()

    def create(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID) -> FeatureExtraction:
        db_obj = FeatureExtraction(project_id=project_id, created_by=user_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update_status(self, db: Session, db_obj: FeatureExtraction, status: str, generated_at: Optional[str] = None) -> FeatureExtraction:
        db_obj.generation_status = status
        if generated_at:
            db_obj.generated_at = generated_at
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: uuid.UUID) -> None:
        stmt = delete(FeatureExtraction).where(FeatureExtraction.id == id)
        db.execute(stmt)
        db.commit()


class ExtractedFeatureRepository:
    def create(self, db: Session, extraction_id: uuid.UUID, item: FeatureOutputItem) -> ExtractedFeature:
        db_obj = ExtractedFeature(
            extraction_id=extraction_id,
            feature_name=item.name,
            feature_description=item.description,
            feature_category=item.category,
            business_value=item.business_value,
            user_value=item.user_value,
            innovation_score=item.innovation_score,
            confidence_score=item.confidence_score,
            reasoning=item.reasoning
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

feature_extraction_repository = FeatureExtractionRepository()
extracted_feature_repository = ExtractedFeatureRepository()
