import os
import joblib
import logging
from typing import Any, Optional, Dict

logger = logging.getLogger(__name__)

DEFAULT_MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "artifacts", "models", "startup_success_model.pkl"
)


class ModelLoader:
    """
    Singleton — loads and caches the active ML model bundle.
    Bundle format: { model, preprocessor, feature_columns, model_type, random_seed }
    """
    _instance = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super().__new__(cls)
            cls._instance._bundle: Optional[Dict[str, Any]] = None
            cls._instance._model_version: Optional[str] = None
        return cls._instance

    def load_model(self, model_path: str = DEFAULT_MODEL_PATH) -> Dict[str, Any]:
        """Loads the bundle from disk and caches it."""
        if self._bundle is not None:
            return self._bundle

        if not os.path.exists(model_path):
            logger.warning(f"Model bundle not found at {model_path}. Will attempt to seed.")
            self._seed_model(model_path)

        if not os.path.exists(model_path):
            raise FileNotFoundError(
                f"Trained model bundle not found at {model_path}. "
                "Call POST /api/v1/predictions/train to train the initial model."
            )

        try:
            self._bundle = joblib.load(model_path)
            # Extract version from metadata if present, fallback to filename
            self._model_version = self._bundle.get("version", "startup-success-v1")
            logger.info(f"Loaded ML bundle v={self._model_version} from {model_path}")
            return self._bundle
        except Exception as e:
            logger.error(f"Failed to load model bundle: {e}")
            raise RuntimeError(f"Failed to load model: {e}")

    def _seed_model(self, model_path: str) -> None:
        """Automatically seeds the first model using the deterministic synthetic dataset."""
        try:
            logger.info("Seeding initial ML model from synthetic dataset...")
            from app.ml.training.model_trainer import ModelTrainer
            from app.ml.training.constants import FEATURE_COLUMNS, TARGET_COLUMN
            import pandas as pd
            import numpy as np

            rng = np.random.RandomState(42)
            n = 300
            data = {
                "validation_score": rng.uniform(20, 100, n),
                "market_score": rng.uniform(20, 100, n),
                "competition_score": rng.uniform(10, 90, n),
                "audience_size": rng.uniform(500, 2_000_000, n),
                "feature_count": rng.randint(3, 40, n).astype(float),
                "complexity_score": rng.uniform(1, 10, n),
                "pricing_score": rng.uniform(10, 100, n),
            }
            # Deterministic success label derived from features
            raw_success = (
                data["validation_score"] * 0.3
                + data["market_score"] * 0.25
                - data["competition_score"] * 0.2
                + data["pricing_score"] * 0.15
                - data["complexity_score"] * 5
            )
            data[TARGET_COLUMN] = (raw_success > raw_success.mean()).astype(int)

            df = pd.DataFrame(data)
            trainer = ModelTrainer(model_type="xgboost", random_seed=42)
            metrics = trainer.train_and_evaluate(df[FEATURE_COLUMNS], df[TARGET_COLUMN])

            # Inject version into bundle before saving
            os.makedirs(os.path.dirname(model_path), exist_ok=True)
            import joblib
            bundle = {
                "model": trainer.model,
                "preprocessor": trainer.preprocessor,
                "feature_columns": FEATURE_COLUMNS,
                "model_type": "xgboost",
                "random_seed": 42,
                "version": "startup-success-v1",
                "metrics": metrics,
            }
            joblib.dump(bundle, model_path)
            logger.info(f"Seeded initial model — acc={metrics.get('accuracy')}, roc_auc={metrics.get('roc_auc')}")
        except Exception as e:
            logger.error(f"Auto-seeding failed: {e}")

    def get_model(self) -> Any:
        """Returns the raw sklearn/XGBoost model from the bundle."""
        bundle = self.load_model()
        return bundle["model"]

    def get_bundle(self) -> Dict[str, Any]:
        """Returns the full artifact bundle."""
        return self.load_model()

    def get_version(self) -> Optional[str]:
        """Returns the model version string."""
        if self._bundle is None:
            try:
                self.load_model()
            except Exception:
                return None
        return self._model_version

    def reload(self, model_path: str = DEFAULT_MODEL_PATH) -> None:
        """Forces reload from disk (called after model activation)."""
        self._bundle = None
        self._model_version = None
        self.load_model(model_path)

    def is_loaded(self) -> bool:
        return self._bundle is not None


# Global singleton
model_loader = ModelLoader()
