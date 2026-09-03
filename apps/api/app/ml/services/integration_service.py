import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException

from app.models.project import Project
from app.models.idea_validation import IdeaValidation, ValidationReport
from app.models.competitor import CompetitorAnalysis, Competitor
from app.modules.customer_research.models import CustomerResearch, CustomerICP
from app.ml.schemas.prediction import PredictionRequest, PredictionResponse
from app.ml.services.prediction_service import PredictionService
from app.ml.services.explainability_service import ExplainabilityService
import logging

logger = logging.getLogger(__name__)

class IntegrationService:
    
    @staticmethod
    async def _extract_ml_features(db: AsyncSession, project_id: uuid.UUID) -> PredictionRequest:
        """
        Gathers data from Module 1 (Validation), Module 2 (Competitors), 
        and Module 3 (Customer Research), and maps them into the PredictionRequest schema.
        """
        # 1. Gather Idea Validation
        val_result = await db.execute(select(IdeaValidation).where(IdeaValidation.project_id == project_id).order_by(IdeaValidation.created_at.desc()))
        idea_val = val_result.scalars().first()
        if not idea_val:
            raise HTTPException(status_code=400, detail="Complete Idea Validation before generating a prediction.")
            
        report_result = await db.execute(select(ValidationReport).where(ValidationReport.validation_id == idea_val.id).order_by(ValidationReport.created_at.desc()))
        val_report = report_result.scalars().first()
        if not val_report:
            raise HTTPException(status_code=400, detail="Idea Validation report is incomplete. Please finish validation.")

        # 2. Gather Competitor Analysis
        comp_result = await db.execute(select(CompetitorAnalysis).where(CompetitorAnalysis.project_id == project_id).order_by(CompetitorAnalysis.created_at.desc()))
        comp_analysis = comp_result.scalars().first()
        if not comp_analysis:
            raise HTTPException(status_code=400, detail="Complete Competitor Intelligence before generating a prediction.")
            
        # Get actual competitors count
        comps = await db.execute(select(Competitor).where(Competitor.analysis_id == comp_analysis.id))
        comps_count = len(comps.scalars().all())

        # 3. Gather Customer Research
        icp_result = await db.execute(select(CustomerICP).where(CustomerICP.project_id == project_id).order_by(CustomerICP.created_at.desc()))
        icp = icp_result.scalars().first()
        if not icp:
            raise HTTPException(status_code=400, detail="Complete Customer Research before generating a prediction.")

        # 4. Feature Extraction & Mapping Heuristics
        
        # Industry & Target Users (Direct mapping from IdeaValidation)
        industry = idea_val.industry or "Technology"
        target_users = idea_val.target_users or idea_val.customer_segment or "General Market"
        
        # Market Size (Heuristic mapping from ValidationReport market_score 0-100 to USD scale)
        # Assuming 1 score point ~ 100M TAM (Score 100 = 10B TAM)
        mkt_score = val_report.market_score or 50.0
        market_size = mkt_score * 100_000_000.0
        
        # Competition Score (Blend of ValidationReport and actual Competitor Count)
        comp_base_score = val_report.competition_score or 50.0
        # If they have many competitors listed, increase score
        adjusted_comp_score = min(comp_base_score + (comps_count * 5), 100.0)
        
        # Team Size (Derived from ICP company_size or defaulting to small team)
        team_size_map = {
            "1-10": 5,
            "11-50": 30,
            "51-200": 100,
            "201-500": 350,
            "500+": 1000,
        }
        icp_company_size = icp.company_size if icp and icp.company_size else "1-10"
        team_size = team_size_map.get(icp_company_size, 5)
        
        # Pricing Model (Derived from ICP budget or defaults)
        pricing_model = "Subscription"
        if icp and icp.monthly_budget:
            budget = icp.monthly_budget.lower()
            if "high" in budget or "enterprise" in budget:
                pricing_model = "Enterprise"
            elif "low" in budget or "free" in budget:
                pricing_model = "Freemium"
                
        # Funding Stage (Usually a preset for these predictions if not explicitly asked, assume Seed for new validations)
        funding_stage = "Seed"

        # Validate and build final Prediction Request
        try:
            return PredictionRequest(
                industry=industry,
                market_size=market_size,
                competition_score=adjusted_comp_score,
                pricing_model=pricing_model,
                target_users=target_users,
                team_size=team_size,
                funding_stage=funding_stage
            )
        except Exception as e:
            logger.error(f"Feature Validation Failed: {e}")
            raise HTTPException(status_code=400, detail="Unable to generate a reliable prediction because required analysis data is incomplete or invalid.")

    @staticmethod
    async def run_integrated_prediction(db: AsyncSession, project_id: uuid.UUID, user_id: uuid.UUID, organization_id: uuid.UUID) -> PredictionResponse:
        """
        Orchestrates extracting features, predicting, and generating explainability.
        """
        # 1. Check Project exists
        proj_result = await db.execute(select(Project).where(Project.id == project_id))
        project = proj_result.scalars().first()
        if not project or project.organization_id != organization_id:
            raise HTTPException(status_code=403, detail="Not authorized to access this project.")

        # 2. Extract features from Modules 1-3
        prediction_request = await IntegrationService._extract_ml_features(db, project_id)
        
        # 3. Generate ML Prediction (Phase 8.4)
        prediction_response = await PredictionService.create_prediction(
            db=db, 
            request=prediction_request, 
            organization_id=organization_id, 
            user_id=user_id,
            project_id=project_id
        )
        
        # 4. Trigger Explainability Generation asynchronously or await it (Phase 8.5)
        # Using the GenerateExplanationRequest schema
        from app.ml.schemas.explainability import GenerateExplanationRequest
        exp_req = GenerateExplanationRequest(prediction_id=prediction_response.id)
        await ExplainabilityService.generate_explanation(db, exp_req)
        
        return prediction_response
