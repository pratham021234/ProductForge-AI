from uuid import UUID
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from app.ml.schemas.prediction import PredictionRequest, MLPredictionResponse, MLPredictionHistoryResponse
from app.ml.repositories.prediction import MLPredictionRepository
from app.ml.utils.logger import log_prediction_attempt, log_model_unavailable
from app.ml.utils.exceptions import ModelNotAvailableException, PredictionValidationException

class PredictionService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repository = MLPredictionRepository(session)

    async def predict_success(self, request: PredictionRequest) -> MLPredictionResponse:
        # Log the attempt
        log_prediction_attempt(str(request.organization_id), str(request.project_id), len(request.features))

        if not request.features:
            raise PredictionValidationException("At least one feature must be provided for prediction.")

        # Create base prediction record
        prediction = await self.repository.create_prediction(
            organization_id=request.organization_id,
            project_id=request.project_id,
            model_id=None,
            prediction_score=None,
            confidence_score=None,
            risk_level="pending_model"
        )

        # Store input features
        features_data = [
            {
                "feature_name": f.feature_name,
                "feature_value": f.feature_value,
                "feature_type": f.feature_type
            }
            for f in request.features
        ]
        await self.repository.add_features(prediction.id, features_data)

        # Log history
        await self.repository.add_history(
            prediction.id, 
            action="PREDICTION_REQUESTED", 
            details={"features_count": len(request.features)}
        )
        await self.repository.add_history(
            prediction.id, 
            action="PREDICTION_FAILED", 
            details={"reason": "Model Not Available", "phase": "8.1 Infrastructure Setup"}
        )

        # We return the constructed entity, but in a real scenario we might calculate and update.
        # Since this is infrastructure phase, we throw an intentional exception to simulate ML backend offline
        log_model_unavailable("StartupSuccessModel")
        
        # We will retrieve it one more time to include features in response
        complete_prediction = await self.repository.get_prediction(prediction.id)
        
        # The prompt instructed: "return structured 'Model Not Available' responses where appropriate"
        # Since it's a REST API, we can either raise the custom exception to let the global handler return 503,
        # OR we return a prediction object with `risk_level="Model Not Available"`.
        # We will raise the exception to be handled by FastAPI exception handler for a proper structured HTTP response.
        raise ModelNotAvailableException("Model Not Available. ML Infrastructure Foundation is active, but models are pending deployment.")

    async def get_history(self, prediction_id: UUID) -> List[MLPredictionHistoryResponse]:
        history = await self.repository.get_history(prediction_id)
        return [MLPredictionHistoryResponse.model_validate(h) for h in history]

    async def get_prediction(self, prediction_id: UUID) -> MLPredictionResponse:
        prediction = await self.repository.get_prediction(prediction_id)
        if not prediction:
            raise PredictionValidationException("Prediction not found.")
        return MLPredictionResponse.model_validate(prediction)
