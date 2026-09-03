import shap
import numpy as np
import pandas as pd
import logging
from typing import Dict, Any

from app.ml.inference.model_loader import model_loader
from app.ml.inference.predictor import Predictor
from app.ml.schemas.prediction import PredictionRequest
from app.ml.training.constants import FEATURE_COLUMNS

logger = logging.getLogger(__name__)

# Human-readable labels for canonical feature columns
FEATURE_LABELS = {
    "validation_score": "Idea Validation Score",
    "market_score": "Market Size Score",
    "competition_score": "Competition Intensity",
    "audience_size": "Target Audience Size",
    "feature_count": "Product Feature Count",
    "complexity_score": "Technical Complexity",
    "pricing_score": "Pricing Attractiveness",
}


class ShapEngine:
    _explainer = None
    _model_version: str = None

    @classmethod
    def _get_explainer(cls, model):
        """Returns a cached SHAP TreeExplainer, refreshed when model version changes."""
        current_version = model_loader.get_version()

        if cls._explainer is None or cls._model_version != current_version:
            try:
                cls._explainer = shap.TreeExplainer(model)
                cls._model_version = current_version
                logger.info(f"SHAP TreeExplainer initialized for model v={current_version}")
            except Exception as e:
                logger.error(f"Failed to init SHAP TreeExplainer: {e}")
                raise
        return cls._explainer

    @classmethod
    def calculate_shap_values(cls, request: PredictionRequest) -> Dict[str, float]:
        """
        Computes local SHAP values for a single PredictionRequest.
        Returns a dict mapping human-readable feature labels → SHAP impact (signed).
        """
        bundle = model_loader.get_bundle()
        model = bundle["model"]
        preprocessor = bundle["preprocessor"]

        if model is None:
            raise ValueError("Model not loaded. Cannot compute SHAP values.")

        explainer = cls._get_explainer(model)

        # Preprocess using the SAVED pipeline (no leakage)
        df = Predictor._preprocess(request)
        X_proc = preprocessor.transform(df)

        # Compute SHAP values
        shap_values = explainer.shap_values(X_proc)

        # Handle different SHAP output shapes:
        # XGBoost binary → 2D array [n_samples, n_features]
        # RF → list [class_0_arr, class_1_arr]
        if isinstance(shap_values, list):
            # Random Forest: use class 1 (success)
            success_shap = np.array(shap_values[1][0])
        else:
            arr = np.array(shap_values)
            if arr.ndim == 3:
                # Multi-output binary: shape [n_samples, n_features, n_classes]
                success_shap = arr[0, :, 1]
            elif arr.ndim == 2:
                # Binary: shape [n_samples, n_features]
                success_shap = arr[0]
            else:
                success_shap = arr

        # Map to human-readable labels
        feature_impacts = {}
        for idx, col in enumerate(FEATURE_COLUMNS):
            if idx < len(success_shap):
                label = FEATURE_LABELS.get(col, col)
                feature_impacts[label] = float(success_shap[idx])

        return feature_impacts
