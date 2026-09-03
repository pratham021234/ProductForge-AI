import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from typing import Any, Dict
from app.ml.models.base_model import BaseMLModel

class RandomForestModel(BaseMLModel):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Defaults if not provided
        self.hyperparameters = {
            "n_estimators": kwargs.get("n_estimators", 100),
            "max_depth": kwargs.get("max_depth", None),
            "min_samples_split": kwargs.get("min_samples_split", 2),
            "min_samples_leaf": kwargs.get("min_samples_leaf", 1),
            "random_state": kwargs.get("random_state", 42)
        }
        self.model = RandomForestClassifier(**self.hyperparameters)
        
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
