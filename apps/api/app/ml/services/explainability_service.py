import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status

from app.ml.models import MLPrediction, MLPredictionFeature, MLExplanation, MLFeatureImportance
from app.ml.schemas.explainability import ExplanationResponse, FeatureFactor, GenerateExplanationRequest
from app.ml.schemas.prediction import PredictionRequest
from app.ml.explainability.shap_engine import ShapEngine
from app.ml.explainability.feature_importance import FeatureImportanceService
from app.ml.explainability.explanation_generator import ExplanationGenerator

class ExplainabilityService:
    
    @staticmethod
    async def get_explanation(db: AsyncSession, prediction_id: uuid.UUID) -> Optional[ExplanationResponse]:
        """Fetches an existing explanation from the DB if it exists."""
        
        pred_result = await db.execute(select(MLPrediction).where(MLPrediction.id == prediction_id))
        prediction = pred_result.scalars().first()
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
            
        exp_result = await db.execute(select(MLExplanation).where(MLExplanation.prediction_id == prediction_id))
        explanation = exp_result.scalars().first()
        
        if not explanation:
            return None
            
        feat_result = await db.execute(select(MLFeatureImportance).where(MLFeatureImportance.prediction_id == prediction_id))
        features = feat_result.scalars().all()
        
        # Categorize features for response
        positive_factors = [FeatureFactor(feature=f.feature_name, impact=f.importance_score, direction=f.direction) for f in features if f.direction == "positive"]
        negative_factors = [FeatureFactor(feature=f.feature_name, impact=f.importance_score, direction=f.direction) for f in features if f.direction == "negative"]
        
        # We did not strictly save Global vs Local as separate enums, but we can return absolute global importance 
        # by taking all features and returning their absolute scores if they were stored normalized, or just sort them.
        feature_importance = [FeatureFactor(feature=f.feature_name, impact=abs(f.importance_score), direction=f.direction) for f in features]
        feature_importance.sort(key=lambda x: x.impact, reverse=True)
        
        positive_factors.sort(key=lambda x: x.impact, reverse=True)
        negative_factors.sort(key=lambda x: x.impact)
        
        return ExplanationResponse(
            prediction_id=prediction.id,
            success_probability=prediction.prediction_score or 0.0,
            confidence_score=prediction.confidence_score or 0.0,
            positive_factors=positive_factors[:5],
            negative_factors=negative_factors[:5],
            feature_importance=feature_importance,
            summary=explanation.summary,
            risk_analysis=explanation.risk_analysis,
            recommendations=explanation.recommendations,
            created_at=explanation.created_at
        )

    @staticmethod
    async def generate_explanation(db: AsyncSession, request: GenerateExplanationRequest) -> ExplanationResponse:
        """Generates a new explanation using SHAP and stores it."""
        
        prediction_id = request.prediction_id
        
        # 1. Fetch Prediction and Features
        pred_result = await db.execute(select(MLPrediction).where(MLPrediction.id == prediction_id))
        prediction = pred_result.scalars().first()
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
            
        # Check if already exists
        existing = await ExplainabilityService.get_explanation(db, prediction_id)
        if existing:
            return existing
            
        feat_result = await db.execute(select(MLPredictionFeature).where(MLPredictionFeature.prediction_id == prediction_id))
        db_features = feat_result.scalars().all()
        
        # Reconstruct PredictionRequest from saved EAV features
        feat_dict = {f.feature_name: f.feature_value for f in db_features}
        try:
            # We must parse values correctly (e.g., numbers to floats)
            pred_req = PredictionRequest(
                industry=feat_dict.get("industry", ""),
                market_size=float(feat_dict.get("market_size", 0)),
                competition_score=float(feat_dict.get("competition_score", 0)),
                pricing_model=feat_dict.get("pricing_model", ""),
                target_users=feat_dict.get("target_users", ""),
                team_size=int(feat_dict.get("team_size", 0)),
                funding_stage=feat_dict.get("funding_stage", "")
            )
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not reconstruct prediction inputs: {str(e)}")
            
        # 2. Calculate SHAP
        try:
            raw_impacts = ShapEngine.calculate_shap_values(pred_req)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to calculate SHAP: {str(e)}")
            
        # 3. Process Importance
        global_imp, pos_factors, neg_factors = FeatureImportanceService.process_impacts(raw_impacts)
        
        # 4. Generate AI Text
        summary, risk, recommendations = ExplanationGenerator.generate_explanation(
            success_probability=prediction.prediction_score or 0.0,
            positive_factors=pos_factors,
            negative_factors=neg_factors
        )
        
        # 5. Persist to DB
        new_exp = MLExplanation(
            prediction_id=prediction_id,
            summary=summary,
            risk_analysis=risk,
            recommendations=recommendations
        )
        db.add(new_exp)
        
        # Save raw impacts as FeatureImportance rows
        imp_rows = []
        for feat, impact in raw_impacts.items():
            direction = "positive" if impact > 0 else "negative" if impact < 0 else "neutral"
            imp_rows.append(MLFeatureImportance(
                prediction_id=prediction_id,
                feature_name=feat,
                importance_score=impact,
                direction=direction
            ))
        db.add_all(imp_rows)
        await db.commit()
        
        # 6. Return Response
        return ExplanationResponse(
            prediction_id=prediction.id,
            success_probability=prediction.prediction_score or 0.0,
            confidence_score=prediction.confidence_score or 0.0,
            positive_factors=pos_factors,
            negative_factors=neg_factors,
            feature_importance=global_imp,
            summary=summary,
            risk_analysis=risk,
            recommendations=recommendations,
            created_at=new_exp.created_at
        )
