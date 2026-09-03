import uuid
import json
import logging
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.modules.feature_extraction.models import FeatureExtraction
from app.modules.feature_extraction.schemas import FeatureExtractionResponse, FeatureOutputItem
from app.modules.feature_extraction.repositories import feature_extraction_repository, extracted_feature_repository
from app.modules.feature_extraction.agent import feature_extraction_agent

from app.services.project import project_service
from app.modules.customer_research.repositories import customer_research_repository
from app.modules.jtbd.repositories import jtbd_repository
from app.repositories.idea_validation import IdeaValidationRepository
from app.repositories.competitor import competitor_repo as competitor_repository

logger = logging.getLogger(__name__)

class FeatureExtractionService:

    def _collect_context(self, db: Session, project_id: uuid.UUID) -> dict:
        # Collect Project Data
        project = project_service.get_project(db, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        project_data = {"name": project.name, "description": project.description}
        
        # Collect Validation Report
        validation = validation_report_repository.get_by_project(db, project_id)
        validation_data = "No validation report available."
        if validation:
            validation_data = f"Score: {validation.overall_score}\nSummary: {validation.executive_summary}\nRisks: {validation.risks_json}"

        # Collect Competitors
        competitors = competitor_repository.get_by_project(db, project_id)
        competitors_data = "No competitor data available."
        if competitors:
            comps = []
            for c in competitors:
                comps.append(f"- {c.name}: Strengths: {c.strengths}, Weaknesses: {c.weaknesses}")
            competitors_data = "\n".join(comps)

        # Collect Personas and JTBD from Customer Research & JTBD modules
        research = customer_research_repository.get_by_project(db, project_id)
        personas_data = "No persona data available."
        if research and research.personas:
            p_list = []
            for p in research.personas:
                p_list.append(f"- {p.name} ({p.role}): Pains: {p.pain_points}, Goals: {p.goals}")
            personas_data = "\n".join(p_list)
            
        jtbd = jtbd_repository.get_by_project(db, project_id)
        jtbd_data = "No JTBD data available."
        if jtbd:
            jtbd_list = []
            if jtbd.functional_jobs: jtbd_list.extend(jtbd.functional_jobs)
            if jtbd.emotional_jobs: jtbd_list.extend(jtbd.emotional_jobs)
            if jtbd.social_jobs: jtbd_list.extend(jtbd.social_jobs)
            jtbd_data = "\n".join(jtbd_list)
        elif research and research.jtbd:
            # Fallback to older JTBD model if needed
            jtbd_data = "\n".join([j.statement for j in research.jtbd if j.statement])

        return {
            "project_data": project_data,
            "validation_data": validation_data,
            "competitors_data": competitors_data,
            "personas_data": personas_data,
            "jtbd_data": jtbd_data
        }

    async def generate_features(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID) -> FeatureExtractionResponse:
        existing = feature_extraction_repository.get_by_project(db, project_id)
        if existing:
            if existing.generation_status == "processing":
                raise HTTPException(status_code=400, detail="Feature extraction is already processing.")
            feature_extraction_repository.delete(db, existing.id)

        # Create tracking record
        extraction = feature_extraction_repository.create(db, project_id, user_id)
        feature_extraction_repository.update_status(db, extraction, "processing")
        
        try:
            # Collect all data
            context = self._collect_context(db, project_id)
            
            # Call Agent
            output = await feature_extraction_agent.extract_features(**context)
            
            # Store Features
            all_features = []
            if output.core_features: all_features.extend(output.core_features)
            if output.ai_features: all_features.extend(output.ai_features)
            if output.automation_features: all_features.extend(output.automation_features)
            if output.growth_features: all_features.extend(output.growth_features)
            if output.analytics_features: all_features.extend(output.analytics_features)
            if output.differentiator_features: all_features.extend(output.differentiator_features)
            
            for item in all_features:
                extracted_feature_repository.create(db, extraction.id, item)

            # Mark completed
            extraction = feature_extraction_repository.update_status(db, extraction, "completed", datetime.now().isoformat())
            return self.get_features(db, project_id)

        except Exception as e:
            logger.error(f"Error during feature extraction: {e}")
            feature_extraction_repository.update_status(db, extraction, "failed")
            raise HTTPException(status_code=500, detail=str(e))


    def get_features(self, db: Session, project_id: uuid.UUID) -> FeatureExtractionResponse:
        extraction = feature_extraction_repository.get_by_project(db, project_id)
        if not extraction:
            raise HTTPException(status_code=404, detail="Feature extraction not found.")
        return extraction

    async def regenerate_features(self, db: Session, project_id: uuid.UUID, user_id: uuid.UUID) -> FeatureExtractionResponse:
        return await self.generate_features(db, project_id, user_id)

    def delete_features(self, db: Session, project_id: uuid.UUID) -> dict:
        extraction = feature_extraction_repository.get_by_project(db, project_id)
        if not extraction:
            raise HTTPException(status_code=404, detail="Feature extraction not found.")
        feature_extraction_repository.delete(db, extraction.id)
        return {"success": True}

feature_extraction_service = FeatureExtractionService()
