from typing import List, Optional, Any, Dict
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.ml.models import MLPrediction, MLPredictionFeature, MLPredictionHistory

class MLPredictionRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_prediction(
        self,
        organization_id: UUID,
        project_id: Optional[UUID],
        model_id: Optional[UUID] = None,
        prediction_score: Optional[float] = None,
        confidence_score: Optional[float] = None,
        risk_level: Optional[str] = None
    ) -> MLPrediction:
        db_prediction = MLPrediction(
            organization_id=organization_id,
            project_id=project_id,
            model_id=model_id,
            prediction_score=prediction_score,
            confidence_score=confidence_score,
            risk_level=risk_level
        )
        self.session.add(db_prediction)
        await self.session.commit()
        await self.session.refresh(db_prediction)
        return db_prediction

    async def add_features(self, prediction_id: UUID, features: List[Dict[str, Any]]) -> List[MLPredictionFeature]:
        db_features = [
            MLPredictionFeature(
                prediction_id=prediction_id,
                feature_name=f["feature_name"],
                feature_value=f["feature_value"],
                feature_type=f["feature_type"]
            )
            for f in features
        ]
        self.session.add_all(db_features)
        await self.session.commit()
        return db_features

    async def add_history(self, prediction_id: UUID, action: str, details: Optional[Dict[str, Any]] = None) -> MLPredictionHistory:
        db_history = MLPredictionHistory(
            prediction_id=prediction_id,
            action=action,
            details=details
        )
        self.session.add(db_history)
        await self.session.commit()
        await self.session.refresh(db_history)
        return db_history

    async def get_prediction(self, prediction_id: UUID) -> Optional[MLPrediction]:
        stmt = (
            select(MLPrediction)
            .options(selectinload(MLPrediction.features))
            .where(MLPrediction.id == prediction_id)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_predictions_by_organization(
        self, organization_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[MLPrediction]:
        stmt = (
            select(MLPrediction)
            .options(selectinload(MLPrediction.features))
            .where(MLPrediction.organization_id == organization_id)
            .order_by(MLPrediction.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_history(self, prediction_id: UUID) -> List[MLPredictionHistory]:
        stmt = (
            select(MLPredictionHistory)
            .where(MLPredictionHistory.prediction_id == prediction_id)
            .order_by(MLPredictionHistory.created_at.desc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
