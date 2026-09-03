import pandas as pd
from typing import Tuple, Dict, Any

from app.ml.preprocessing.cleaners import DatasetCleaner
from app.ml.preprocessing.feature_mapper import FeatureMapper
from app.ml.preprocessing.encoders import CategoricalEncoder
from app.ml.preprocessing.normalizers import NumericNormalizer

class DatasetPreprocessingService:
    @staticmethod
    def process(
        df: pd.DataFrame, 
        numeric_strategy: str = "mean", 
        categorical_strategy: str = "mode", 
        normalization_strategy: str = "standard"
    ) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Runs the full preprocessing pipeline.
        Returns: (processed_df, preprocessing_steps_metadata)
        """
        # 1. Cleaning
        cleaned_df = DatasetCleaner.handle_missing_values(df, numeric_strategy, categorical_strategy)

        # 2. Mapping
        mapped_df = FeatureMapper.map_features(cleaned_df)

        # 3. Encoding
        encoded_df, encoders = CategoricalEncoder.encode(mapped_df)

        # 4. Normalization
        normalized_df, scalers = NumericNormalizer.normalize(encoded_df, normalization_strategy)

        # Build metadata about steps taken
        preprocessing_steps = {
            "missing_value_numeric": numeric_strategy,
            "missing_value_categorical": categorical_strategy,
            "normalization": normalization_strategy,
            "encoded_columns": list(encoders.keys()),
            "normalized_columns": list(scalers.keys())
        }

        return normalized_df, preprocessing_steps

    @staticmethod
    def generate_data_quality_report(original_df: pd.DataFrame, valid_df: pd.DataFrame, invalid_df: pd.DataFrame) -> Dict[str, Any]:
        """Generates the data quality report based on pre-processed state."""
        total_rows = len(original_df)
        valid_rows = len(valid_df)
        invalid_rows = len(invalid_df)

        # Missing Values
        missing_values = valid_df.isnull().sum().to_dict()

        # Duplicates
        duplicate_rows = valid_df.duplicated().sum()

        # Distributions (only on categorical for simplicity)
        feature_dist = {}
        if 'industry' in valid_df.columns:
            feature_dist['industry'] = valid_df['industry'].value_counts(dropna=False).to_dict()

        class_dist = {}
        if 'success_label' in valid_df.columns:
            class_dist['success_label'] = valid_df['success_label'].value_counts(dropna=False).to_dict()

        # Score calculation
        score = 0
        if total_rows > 0:
            valid_ratio = valid_rows / total_rows
            missing_ratio = (sum(missing_values.values()) / (valid_rows * len(valid_df.columns))) if valid_rows > 0 else 1
            score = (valid_ratio * 0.7) + ((1 - missing_ratio) * 0.3)
            score = round(score * 100, 2)

        return {
            "total_rows": int(total_rows),
            "valid_rows": int(valid_rows),
            "invalid_rows": int(invalid_rows),
            "missing_values": {k: int(v) for k, v in missing_values.items()},
            "duplicate_rows": int(duplicate_rows),
            "feature_distribution": feature_dist,
            "class_distribution": class_dist,
            "data_quality_score": float(score)
        }
