"""
Canonical ML feature definitions for the ProductForge startup success predictor.
All training and inference code must import constants from here to ensure consistency.
"""
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer

# Canonical ProductForge ML feature columns
FEATURE_COLUMNS = [
    "validation_score",
    "market_score",
    "competition_score",
    "audience_size",
    "feature_count",
    "complexity_score",
    "pricing_score",
]

TARGET_COLUMN = "success"
RANDOM_SEED = 42


def build_preprocessing_pipeline() -> Pipeline:
    """Creates the canonical sklearn preprocessing pipeline (imputer + scaler)."""
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
