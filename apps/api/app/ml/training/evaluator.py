import pandas as pd
from typing import Dict, Any
from app.ml.models.base_model import BaseMLModel
from app.ml.training.metrics import MetricsCalculator

class ModelEvaluator:
    @staticmethod
    def evaluate(model: BaseMLModel, X_test: pd.DataFrame, y_test: pd.Series) -> Dict[str, Any]:
        """Evaluates a trained model against the test set and returns all metrics."""
        
        y_pred = model.predict(X_test)
        y_prob = model.predict_proba(X_test)
        
        metrics = MetricsCalculator.calculate_all(y_test, y_pred, y_prob)
        cm, cr = MetricsCalculator.calculate_reports(y_test, y_pred)
        
        return {
            "metrics": metrics,
            "confusion_matrix": cm,
            "classification_report": cr
        }
