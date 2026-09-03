import os
import joblib
import pandas as pd
import numpy as np
from typing import Tuple, Dict, Any
from xgboost import XGBClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
import logging

logger = logging.getLogger(__name__)

# Canonical ProductForge feature columns used by training AND inference
FEATURE_COLUMNS = [
    "validation_score",
    "market_score",
    "competition_score",
    "audience_size",
    "feature_count",
    "complexity_score",
    "pricing_score",
]

TARGET_COLUMN = "success"
RANDOM_SEED = 42


def build_preprocessing_pipeline() -> Pipeline:
    """Creates the canonical sklearn preprocessing pipeline."""
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])


class ModelTrainer:
    """Trains candidate models, evaluates via StratifiedKFold, selects best."""

    def __init__(self, model_type: str = "xgboost", random_seed: int = RANDOM_SEED):
        self.model_type = model_type.lower()
        self.random_seed = random_seed
        self.preprocessor = build_preprocessing_pipeline()

        if self.model_type == "xgboost":
            self.model = XGBClassifier(
                n_estimators=100,
                max_depth=4,
                learning_rate=0.1,
                random_state=random_seed,
                eval_metric="logloss",
            )
        elif self.model_type == "logistic":
            self.model = LogisticRegression(random_state=random_seed, max_iter=500)
        else:
            raise ValueError(f"Unsupported model type: {model_type}. Choose 'xgboost' or 'logistic'.")

    def train_and_evaluate(self, X: pd.DataFrame, y: pd.Series) -> Dict[str, Any]:
        """
        Trains model with StratifiedKFold CV and final hold-out evaluation.
        Returns comprehensive metrics dict.
        """
        # Ensure only canonical features are used
        for col in FEATURE_COLUMNS:
            if col not in X.columns:
                X[col] = 0.0
        X = X[FEATURE_COLUMNS].copy()

        # Train / test split — stratified
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=self.random_seed, stratify=y
        )

        # Fit preprocessor on train only (no leakage)
        X_train_proc = self.preprocessor.fit_transform(X_train)
        X_test_proc = self.preprocessor.transform(X_test)

        # StratifiedKFold cross-validation
        cv_scores = []
        if len(y_train) >= 10:
            n_folds = min(5, len(y_train) // 5)
            skf = StratifiedKFold(n_splits=n_folds, shuffle=True, random_state=self.random_seed)
            for train_idx, val_idx in skf.split(X_train_proc, y_train):
                fold_X_tr = X_train_proc[train_idx]
                fold_X_val = X_train_proc[val_idx]
                fold_y_tr = y_train.iloc[train_idx]
                fold_y_val = y_train.iloc[val_idx]
                self.model.fit(fold_X_tr, fold_y_tr)
                fold_preds = self.model.predict(fold_X_val)
                cv_scores.append(accuracy_score(fold_y_val, fold_preds))

        # Final training on full train split
        self.model.fit(X_train_proc, y_train)
        preds = self.model.predict(X_test_proc)

        probs = (
            self.model.predict_proba(X_test_proc)[:, 1]
            if hasattr(self.model, "predict_proba") and len(set(y_test)) > 1
            else preds.astype(float)
        )

        metrics: Dict[str, Any] = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_test, preds, zero_division=0)), 4),
            "training_samples": int(len(X_train)),
            "validation_samples": int(len(X_test)),
            "feature_count": int(len(FEATURE_COLUMNS)),
            "cv_folds": len(cv_scores),
            "cv_mean_accuracy": round(float(np.mean(cv_scores)), 4) if cv_scores else None,
            "cv_std_accuracy": round(float(np.std(cv_scores)), 4) if cv_scores else None,
            "random_seed": self.random_seed,
            "model_type": self.model_type,
        }

        try:
            metrics["roc_auc"] = round(float(roc_auc_score(y_test, probs)), 4)
        except ValueError:
            metrics["roc_auc"] = 0.5

        return metrics

    def save(self, filepath: str) -> None:
        """Saves model + preprocessor + metadata as a single joblib bundle."""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        bundle = {
            "model": self.model,
            "preprocessor": self.preprocessor,
            "feature_columns": FEATURE_COLUMNS,
            "model_type": self.model_type,
            "random_seed": self.random_seed,
        }
        joblib.dump(bundle, filepath)
        logger.info(f"Model bundle saved to {filepath}")
