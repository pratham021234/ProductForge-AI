import uuid
import os
import pandas as pd
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException

from app.models.predictions import StartupPrediction
from app.ml.inference.model_loader import model_loader, DEFAULT_MODEL_PATH
from app.ml.inference.predictor import Predictor
from app.ml.schemas.prediction import PredictionRequest
from app.agents.ml_agent.agent import MLAgent
from app.agents.utils.ai_provider import AIProvider

import logging
logger = logging.getLogger(__name__)


class StartupPredictionService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.ml_agent = MLAgent(ai_provider=AIProvider())

    async def predict_success(self, project_id: uuid.UUID, features: Dict[str, Any]) -> StartupPrediction:
        """
        Run ML inference using the active trained model, generate LLM explanation, and persist.
        Features dict should contain canonical ProductForge keys:
          validation_score, market_score, competition_score, audience_size,
          feature_count, complexity_score, pricing_score
        """
        # Build a minimal PredictionRequest from the features dict
        pred_req = PredictionRequest(
            industry=str(features.get("industry", "Technology")),
            market_size=float(features.get("market_score", 50.0)) * 1e8,
            competition_score=float(features.get("competition_score", 50.0)),
            pricing_model=str(features.get("pricing_model", "Subscription")),
            target_users=str(features.get("target_users", "SMB")),
            team_size=int(features.get("team_size", 3)),
            funding_stage=str(features.get("funding_stage", "Seed")),
            # Pass through canonical feature overrides
            validation_score=float(features.get("validation_score", 50.0)),
            market_score=float(features.get("market_score", 50.0)),
            audience_size=float(features.get("audience_size", 10000.0)),
            feature_count=float(features.get("feature_count", 8.0)),
            complexity_score=float(features.get("complexity_score", 5.0)),
            pricing_score=float(features.get("pricing_score", 50.0)),
        )

        # Run inference using the trained model bundle
        success_probability, confidence_score = Predictor.predict(pred_req)

        # Determine risk level
        if success_probability >= 70:
            risk_level = "Low"
        elif success_probability >= 40:
            risk_level = "Medium"
        else:
            risk_level = "High"

        # Generate LLM explanation grounded in actual model output
        explanation = await self.ml_agent.generate_explanation(
            probability=success_probability,
            risk_level=risk_level,
            features=features
        )

        prediction_details = {
            "features": features,
            "explanation": explanation,
        }

        version = model_loader.get_version() or "startup-success-v1"

        prediction = StartupPrediction(
            project_id=project_id,
            success_probability=success_probability,
            confidence_score=confidence_score,
            risk_level=risk_level,
            prediction_details=prediction_details,
            model_version=version
        )

        self.db.add(prediction)
        await self.db.commit()
        await self.db.refresh(prediction)

        return prediction

    async def get_prediction(self, project_id: uuid.UUID) -> Optional[StartupPrediction]:
        stmt = (
            select(StartupPrediction)
            .where(StartupPrediction.project_id == project_id)
            .order_by(StartupPrediction.created_at.desc())
        )
        result = await self.db.execute(stmt)
        pred = result.scalars().first()
        if not pred:
            raise HTTPException(status_code=404, detail="No ML predictions found for this project.")
        return pred
