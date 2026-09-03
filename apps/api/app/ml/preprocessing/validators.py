import pandas as pd
from typing import Tuple, List, Dict, Optional

class DatasetValidator:
    REQUIRED_COLUMNS = [
        "industry",
        "market_size",
        "competition_score",
        "pricing_model",
        "team_size",
        "funding",
        "success_label"
    ]

    @staticmethod
    def validate_schema(df: pd.DataFrame) -> Tuple[bool, Optional[str]]:
        """Checks if all required columns are present in the DataFrame."""
        missing = [col for col in DatasetValidator.REQUIRED_COLUMNS if col not in df.columns]
        if missing:
            return False, f"Missing required columns: {', '.join(missing)}"
        return True, None

    @staticmethod
    def validate_rows(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame, List[Dict]]:
        """
        Validates every row based on business rules.
        Returns: (valid_df, invalid_df, logs)
        """
        logs = []
        valid_indices = []
        invalid_indices = []

        for index, row in df.iterrows():
            row_errors = []
            
            # 1. industry: cannot be null, cannot be empty
            if pd.isna(row.get('industry')) or str(row.get('industry')).strip() == "":
                row_errors.append({"field": "industry", "error": "Cannot be null or empty"})

            # 2. market_size: numeric, > 0
            try:
                ms = float(row.get('market_size'))
                if pd.isna(ms) or ms <= 0:
                    row_errors.append({"field": "market_size", "error": "Must be numeric and > 0"})
            except (ValueError, TypeError):
                row_errors.append({"field": "market_size", "error": "Must be numeric"})

            # 3. competition_score: range 0-100
            try:
                cs = float(row.get('competition_score'))
                if pd.isna(cs) or cs < 0 or cs > 100:
                    row_errors.append({"field": "competition_score", "error": "Must be between 0 and 100"})
            except (ValueError, TypeError):
                row_errors.append({"field": "competition_score", "error": "Must be numeric"})

            # 4. team_size: positive integer
            try:
                ts = int(row.get('team_size'))
                if pd.isna(ts) or ts <= 0:
                    row_errors.append({"field": "team_size", "error": "Must be a positive integer"})
            except (ValueError, TypeError):
                row_errors.append({"field": "team_size", "error": "Must be a valid integer"})

            # 5. funding: numeric, >= 0
            try:
                f = float(row.get('funding'))
                if pd.isna(f) or f < 0:
                    row_errors.append({"field": "funding", "error": "Must be numeric and >= 0"})
            except (ValueError, TypeError):
                row_errors.append({"field": "funding", "error": "Must be numeric"})

            # 6. success_label: binary (0 or 1)
            try:
                sl = int(row.get('success_label'))
                if pd.isna(sl) or sl not in [0, 1]:
                    row_errors.append({"field": "success_label", "error": "Must be binary (0 or 1)"})
            except (ValueError, TypeError):
                row_errors.append({"field": "success_label", "error": "Must be binary (0 or 1)"})

            if row_errors:
                invalid_indices.append(index)
                for err in row_errors:
                    logs.append({
                        "row_number": index + 1,  # 1-indexed for user readability
                        "field_name": err["field"],
                        "validation_error": err["error"]
                    })
            else:
                valid_indices.append(index)

        valid_df = df.loc[valid_indices].copy()
        invalid_df = df.loc[invalid_indices].copy()

        return valid_df, invalid_df, logs
