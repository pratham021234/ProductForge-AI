import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from typing import Tuple, Dict, Any

class NumericNormalizer:
    TARGET_COLS = ["market_size", "competition_score", "team_size", "funding", "monthly_revenue", "customer_count", "growth_rate", "burn_rate", "acquisition_cost"]

    @staticmethod
    def normalize(df: pd.DataFrame, strategy: str = "standard") -> Tuple[pd.DataFrame, Dict[str, Any]]:
        normalized_df = df.copy()
        scalers = {}

        for col in NumericNormalizer.TARGET_COLS:
            if col in normalized_df.columns:
                if strategy == "standard":
                    scaler = StandardScaler()
                elif strategy == "minmax":
                    scaler = MinMaxScaler()
                else:
                    scaler = StandardScaler()

                # Reshape for sklearn
                data = normalized_df[col].values.reshape(-1, 1)
                normalized_df[col] = scaler.fit_transform(data)
                scalers[col] = scaler

        return normalized_df, scalers
