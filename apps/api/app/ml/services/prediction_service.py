import uuid
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status

from app.ml.schemas.prediction import (
    PredictionRequest, 
    PredictionResponse, 
    PredictionHistoryResponse,
    PredictionDetailResponse,
    PredictionDetailFeature
)
from app.ml.inference.predictor import Predictor
from app.ml.inference.risk_engine import RiskEngine
from app.ml.models import MLPrediction, MLPredictionFeature, MLModel
from app.ml.inference.model_loader import model_loader
import logging

logger = logging.getLogger(__name__)

class PredictionService:
    @staticmethod
    async def create_prediction(
        db: AsyncSession, 
        request: PredictionRequest,
        organization_id: uuid.UUID,
        user_id: uuid.UUID,
        project_id: uuid.UUID = None
    ) -> PredictionResponse:
        """Runs inference and persists the prediction."""
        
        # 1. Run inference
        try:
            success_prob, confidence = Predictor.predict(request)
            risk_level = RiskEngine.calculate_risk(success_prob)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Inference Engine Error: {str(e)}"
            )

        # 2. Get active model info
        version = model_loader.get_version() or "1.0.0"
        
        result = await db.execute(select(MLModel).where(MLModel.version == version))
        model_obj = result.scalars().first()
        model_id = model_obj.id if model_obj else None

        # 3. Create Prediction Record
        db_prediction = MLPrediction(
            organization_id=organization_id,
            project_id=project_id,
            model_id=model_id,
            prediction_score=success_prob,
            confidence_score=confidence,
            risk_level=risk_level
        )
        db.add(db_prediction)
        await db.flush() # Flush to get db_prediction.id

        # 4. Save Features
        features_to_save = []
        for field, value in request.dict().items():
            features_to_save.append(MLPredictionFeature(
                prediction_id=db_prediction.id,
                feature_name=field,
                feature_value=str(value),
                feature_type=type(value).__name__
            ))
        
        db.add_all(features_to_save)
        await db.commit()
        await db.refresh(db_prediction)

        return PredictionResponse.from_orm(db_prediction)

    @staticmethod
    async def get_history(
        db: AsyncSession, 
        organization_id: uuid.UUID,
        project_id: uuid.UUID = None,
        page: int = 1,
        size: int = 10
    ) -> PredictionHistoryResponse:
        """Retrieves paginated history for an organization."""
        
        # Count total
        count_query = select(MLPrediction).where(MLPrediction.organization_id == organization_id)
        if project_id:
            count_query = count_query.where(MLPrediction.project_id == project_id)
        count_result = await db.execute(count_query)
        total = len(count_result.scalars().all())
        
        # Get paginated items
        items_query = select(MLPrediction).where(MLPrediction.organization_id == organization_id)
        if project_id:
            items_query = items_query.where(MLPrediction.project_id == project_id)
            
        items_query = items_query.order_by(MLPrediction.created_at.desc()).offset((page - 1) * size).limit(size)
        items_result = await db.execute(items_query)
        items = items_result.scalars().all()
        
        return PredictionHistoryResponse(
            items=[PredictionResponse.from_orm(item) for item in items],
            total=total,
            page=page,
            size=size
        )

    @staticmethod
    async def get_prediction_detail(
        db: AsyncSession, 
        prediction_id: uuid.UUID,
        organization_id: uuid.UUID
    ) -> PredictionDetailResponse:
        """Retrieves details including features for a specific prediction."""
        
        pred_query = select(MLPrediction).where(
            MLPrediction.id == prediction_id,
            MLPrediction.organization_id == organization_id
        )
        pred_result = await db.execute(pred_query)
        prediction = pred_result.scalars().first()
        
        if not prediction:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found")
            
        feat_query = select(MLPredictionFeature).where(MLPredictionFeature.prediction_id == prediction_id)
        feat_result = await db.execute(feat_query)
        features = feat_result.scalars().all()
        
        response = PredictionDetailResponse(
            id=prediction.id,
            success_probability=prediction.prediction_score or 0.0,
            confidence_score=prediction.confidence_score or 0.0,
            risk_level=prediction.risk_level or "Unknown",
            created_at=prediction.created_at,
            features=[PredictionDetailFeature.from_orm(f) for f in features]
        )
        
        return response
