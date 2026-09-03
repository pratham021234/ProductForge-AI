import pandas as pd
import numpy as np

class DatasetCleaner:
    NUMERIC_COLS = ["market_size", "competition_score", "team_size", "funding", "monthly_revenue", "customer_count", "growth_rate", "burn_rate", "acquisition_cost"]
    CATEGORICAL_COLS = ["industry", "pricing_model", "country", "startup_stage"]

    @staticmethod
    def handle_missing_values(df: pd.DataFrame, numeric_strategy: str = "mean", categorical_strategy: str = "mode") -> pd.DataFrame:
        cleaned_df = df.copy()

        # Numeric Columns
        for col in DatasetCleaner.NUMERIC_COLS:
            if col in cleaned_df.columns:
                cleaned_df[col] = pd.to_numeric(cleaned_df[col], errors='coerce')
                if cleaned_df[col].isnull().any():
                    if numeric_strategy == "mean":
                        fill_val = cleaned_df[col].mean()
                    elif numeric_strategy == "median":
                        fill_val = cleaned_df[col].median()
                    else:
                        fill_val = 0
                    # Handle all-NaN columns safely
                    if pd.isna(fill_val):
                        fill_val = 0
                    cleaned_df[col] = cleaned_df[col].fillna(fill_val)

        # Categorical Columns
        for col in DatasetCleaner.CATEGORICAL_COLS:
            if col in cleaned_df.columns:
                cleaned_df[col] = cleaned_df[col].astype(str).replace(["nan", "None", "", "NaN"], np.nan)
                if cleaned_df[col].isnull().any():
                    if categorical_strategy == "mode":
                        mode_s = cleaned_df[col].mode()
                        fill_val = mode_s[0] if not mode_s.empty else "UNKNOWN"
                    else:
                        fill_val = "UNKNOWN"
                    cleaned_df[col] = cleaned_df[col].fillna(fill_val)

        return cleaned_df
