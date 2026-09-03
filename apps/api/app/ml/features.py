import pandas as pd
import numpy as np
from typing import List
from app.ml.training.constants import FEATURE_COLUMNS


class FeatureEngineer:
    """
    Maps ProductForge project signals into canonical ML feature columns.
    Uses the saved preprocessor from the training bundle for inference.
    """

    # Canonical feature names — must match training.FEATURE_COLUMNS
    feature_names: List[str] = FEATURE_COLUMNS

    @staticmethod
    def build_dataframe(features: dict) -> pd.DataFrame:
        """
        Constructs a single-row DataFrame from a feature dict.
        Fills missing canonical columns with 0.0.
        """
        row = {}
        for col in FEATURE_COLUMNS:
            val = features.get(col, 0.0)
            # Coerce to numeric safely
            try:
                row[col] = float(val)
            except (TypeError, ValueError):
                row[col] = 0.0
        return pd.DataFrame([row])[FEATURE_COLUMNS]

    @staticmethod
    def from_validation_report(report: dict) -> dict:
        """
        Extracts canonical ML features from a ProductForge ValidationReport dict.
        All scores are expected in range [0, 100].
        """
        return {
            "validation_score": float(report.get("overall_score", report.get("validation_score", 50.0))),
            "market_score": float(report.get("market_score", 50.0)),
            "competition_score": float(report.get("competition_score", 50.0)),
            "audience_size": float(report.get("audience_size", 5000.0)),
            "feature_count": float(report.get("feature_count", 8.0)),
            "complexity_score": float(report.get("complexity_score", 5.0)),
            "pricing_score": float(report.get("pricing_score", 50.0)),
        }
