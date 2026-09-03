import pandas as pd
from typing import Tuple, List, Dict
from app.ml.preprocessing.validators import DatasetValidator

class DatasetValidationService:
    @staticmethod
    def validate_uploaded_dataset(df: pd.DataFrame) -> Tuple[bool, str, pd.DataFrame, pd.DataFrame, List[Dict]]:
        """
        Validates schema and individual rows.
        Returns: (is_valid_schema, error_message, valid_df, invalid_df, logs)
        """
        schema_valid, schema_error = DatasetValidator.validate_schema(df)
        
        if not schema_valid:
            return False, schema_error, pd.DataFrame(), pd.DataFrame(), []

        valid_df, invalid_df, logs = DatasetValidator.validate_rows(df)

        return True, "", valid_df, invalid_df, logs
