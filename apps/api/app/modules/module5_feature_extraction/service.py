import uuid
import logging
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.module5_feature_extraction.schemas import Module5ExtractedFeatureResponse
from app.modules.module5_feature_extraction.repository import module5_feature_extraction_repository
from app.modules.module5_feature_extraction.agent import module5_feature_agent
from app.services.project import project_service

logger = logging.getLogger(__name__)

class Module5FeatureExtractionService:
    def get_features(self, db: Session, project_id: uuid.UUID) -> List[Module5ExtractedFeatureResponse]:
        features = module5_feature_extraction_repository.get_by_project(db, project_id)
        return [Module5ExtractedFeatureResponse.model_validate(f) for f in features]

    async def generate_features(self, db: Session, project_id: uuid.UUID, generated_by: str) -> dict:
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found.")

        logger.info("generation_started")

        # Mocking gathering context for this module
        context_data = {
            "project_name": project.name,
            "project_description": project.description,
            "validation_results": {"pain_severity": "High", "market_opportunity": "Large"},
            "competitor_analysis": {"gaps": ["No AI Automation", "Poor Mobile UX"]},
            "personas": ["Enterprise Admin", "Sales Rep"],
            "jtbd": ["When I receive a lead, I want to qualify it instantly, so I don't waste time."]
        }

        try:
            # 1. Call Agent
            ai_output = await module5_feature_agent.extract_features(context_data)
            
            # 2. Clear existing
            module5_feature_extraction_repository.clear_project_features(db, project_id)
            
            # 3. Save new features
            module5_feature_extraction_repository.bulk_create(
                db, 
                project_id=project_id, 
                features=ai_output.features,
                generated_by=generated_by
            )
            
            logger.info("generation_completed")
            return {
                "success": True,
                "generated_features": len(ai_output.features)
            }
        except Exception as e:
            logger.error(f"generation_failed: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    def delete_features(self, db: Session, project_id: uuid.UUID) -> dict:
        module5_feature_extraction_repository.clear_project_features(db, project_id)
        return {"success": True}

module5_feature_extraction_service = Module5FeatureExtractionService()
