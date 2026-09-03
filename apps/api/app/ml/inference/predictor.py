import pandas as pd
import logging
from typing import Tuple
from app.ml.features import FeatureEngineer
from app.ml.schemas.prediction import PredictionRequest
from app.ml.inference.model_loader import model_loader

logger = logging.getLogger(__name__)


class Predictor:
    """Handles feature preprocessing and model inference."""

    @staticmethod
    def _preprocess(request: PredictionRequest) -> pd.DataFrame:
        """
        Maps PredictionRequest domain fields to canonical ML features.
        Uses the saved preprocessor from the model bundle (no leakage).
        """
        raw_features = {
            "validation_score": getattr(request, "validation_score", None) or getattr(request, "market_size", 50.0) / 1e8,
            "market_score": getattr(request, "market_score", None) or min(getattr(request, "market_size", 5e9) / 1e8, 100.0),
            "competition_score": getattr(request, "competition_score", 50.0),
            "audience_size": getattr(request, "audience_size", None) or getattr(request, "team_size", 5) * 10000.0,
            "feature_count": getattr(request, "feature_count", 8.0),
            "complexity_score": getattr(request, "complexity_score", None) or 5.0,
            "pricing_score": getattr(request, "pricing_score", 50.0),
        }
        return FeatureEngineer.build_dataframe(raw_features)

    @classmethod
    def predict(cls, request: PredictionRequest) -> Tuple[float, float]:
        """
        Runs inference using the active model bundle.
        Returns (success_probability_pct: float, confidence_score_pct: float).
        Probabilities returned as percentages (0-100).
        """
        try:
            bundle = model_loader.get_bundle()
            model = bundle["model"]
            preprocessor = bundle["preprocessor"]

            df = cls._preprocess(request)
            X_proc = preprocessor.transform(df)

            probabilities = model.predict_proba(X_proc)[0]
            success_prob = float(probabilities[1]) * 100.0

            # Confidence: distance from 50% uncertainty, scaled to [50, 100]
            # A prediction near 50% is uncertain (low confidence); near 0% or 100% is high confidence
            distance_from_uncertainty = abs(success_prob - 50.0)  # 0..50
            confidence = 50.0 + distance_from_uncertainty          # 50..100
            confidence = round(min(confidence, 99.0), 2)

            return round(success_prob, 2), confidence

        except Exception as e:
            logger.error(f"Inference failed: {e}")
            raise RuntimeError(f"Prediction failed: {e}")
