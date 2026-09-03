import pandas as pd
import xgboost as xgb
from typing import Any, Dict
from app.ml.models.base_model import BaseMLModel

class XGBoostModel(BaseMLModel):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Defaults if not provided
        self.hyperparameters = {
            "n_estimators": kwargs.get("n_estimators", 100),
            "max_depth": kwargs.get("max_depth", 6),
            "learning_rate": kwargs.get("learning_rate", 0.3),
            "subsample": kwargs.get("subsample", 1.0),
            "colsample_bytree": kwargs.get("colsample_bytree", 1.0),
            "random_state": kwargs.get("random_state", 42),
            "use_label_encoder": False,
            "eval_metric": "logloss"
        }
        self.model = xgb.XGBClassifier(**self.hyperparameters)
        
    def train(self, X_train: pd.DataFrame, y_train: pd.Series) -> None:
        self.model.fit(X_train, y_train)

    def predict(self, X: pd.DataFrame) -> pd.Series:
        predictions = self.model.predict(X)
        return pd.Series(predictions, index=X.index)
        
    def predict_proba(self, X: pd.DataFrame) -> pd.Series:
        # Assuming binary classification, return probability of class 1
        probabilities = self.model.predict_proba(X)[:, 1]
        return pd.Series(probabilities, index=X.index)

    def get_params(self) -> Dict[str, Any]:
        return self.hyperparameters
