from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)
from typing import Dict, Any, Tuple
import pandas as pd

class MetricsCalculator:
    @staticmethod
    def calculate_all(y_true: pd.Series, y_pred: pd.Series, y_prob: pd.Series) -> Dict[str, Any]:
        """Calculates all standard classification metrics."""
        
        # Handle cases where there might be only one class in y_true
        if len(y_true.unique()) > 1:
            try:
                roc_auc = float(roc_auc_score(y_true, y_prob))
            except Exception:
                roc_auc = 0.0
        else:
            roc_auc = 0.0

        metrics = {
            "accuracy": float(accuracy_score(y_true, y_pred)),
            "precision": float(precision_score(y_true, y_pred, zero_division=0)),
            "recall": float(recall_score(y_true, y_pred, zero_division=0)),
            "f1": float(f1_score(y_true, y_pred, zero_division=0)),
            "roc_auc": roc_auc
        }
        
        return metrics

    @staticmethod
    def calculate_reports(y_true: pd.Series, y_pred: pd.Series) -> Tuple[list[list[int]], str]:
        """Generates confusion matrix and classification report."""
        cm = confusion_matrix(y_true, y_pred).tolist()
        cr = classification_report(y_true, y_pred, zero_division=0)
        return cm, cr
