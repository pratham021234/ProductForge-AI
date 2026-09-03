import pandas as pd
from sklearn.preprocessing import LabelEncoder
from typing import Tuple, Dict

class CategoricalEncoder:
    TARGET_COLS = ["industry", "pricing_model", "startup_stage", "country"]

    @staticmethod
    def encode(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, LabelEncoder]]:
        encoded_df = df.copy()
        encoders = {}

        for col in CategoricalEncoder.TARGET_COLS:
            if col in encoded_df.columns:
                # Ensure strings
                encoded_df[col] = encoded_df[col].astype(str)
                le = LabelEncoder()
                encoded_df[col] = le.fit_transform(encoded_df[col])
                encoders[col] = le

        return encoded_df, encoders
