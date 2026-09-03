import os
import uuid
import logging
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from typing import Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update

from app.ml.training.constants import FEATURE_COLUMNS, TARGET_COLUMN, RANDOM_SEED
from app.ml.training.model_trainer import ModelTrainer
from app.ml.models import MLModel
from app.ml.inference.model_loader import model_loader, DEFAULT_MODEL_PATH

logger = logging.getLogger(__name__)


def generate_seed_dataset(n_samples: int = 300, seed: int = RANDOM_SEED) -> pd.DataFrame:
    """
    Generates a deterministic synthetic startup dataset using only numpy's RandomState.
    All signals have business-meaningful ranges.
    """
    rng = np.random.RandomState(seed)
    data = {
        "validation_score": rng.uniform(20.0, 100.0, n_samples),
        "market_score": rng.uniform(20.0, 100.0, n_samples),
        "competition_score": rng.uniform(5.0, 95.0, n_samples),
        "audience_size": rng.uniform(500.0, 2_000_000.0, n_samples),
        "feature_count": rng.randint(3, 40, n_samples).astype(float),
        "complexity_score": rng.uniform(1.0, 10.0, n_samples),
        "pricing_score": rng.uniform(10.0, 100.0, n_samples),
    }

    # Deterministic target derived from weighted signal combination
    raw_score = (
        data["validation_score"] * 0.30
        + data["market_score"] * 0.25
        - data["competition_score"] * 0.20
        + data["pricing_score"] * 0.15
        - data["complexity_score"] * 4.0
        + np.log1p(data["audience_size"]) * 0.5
    )
    threshold = np.median(raw_score)
    data[TARGET_COLUMN] = (raw_score >= threshold).astype(int)
    return pd.DataFrame(data)


class TrainingService:
    """
    Orchestrates the full training pipeline:
    QUEUED → RUNNING → EVALUATING → COMPLETED / FAILED
    """

    def __init__(self, db: AsyncSession):
        self.db = db

    async def run_training(
        self,
        model_type: str = "xgboost",
        dataset: pd.DataFrame = None,
        version_name: str = None,
        auto_activate: bool = False,
    ) -> Dict[str, Any]:
        """
        Runs the complete training pipeline.
        Uses the synthetic seed dataset if no external dataset is provided.
        """
        run_id = str(uuid.uuid4())
        started_at = datetime.now(timezone.utc)
        logger.info(f"Training run {run_id} STARTED (model_type={model_type})")

        # --- Dataset ---
        if dataset is None:
            logger.info("No external dataset provided; using deterministic synthetic seed dataset.")
            dataset = generate_seed_dataset()

        X = dataset[FEATURE_COLUMNS].copy()
        y = dataset[TARGET_COLUMN].copy()

        # --- Validate ---
        if len(y.unique()) < 2:
            return {
                "run_id": run_id,
                "status": "FAILED",
                "error": "Dataset has only one class — cannot train a classifier.",
            }

        if len(X) < 20:
            return {
                "run_id": run_id,
                "status": "FAILED",
                "error": f"Dataset too small ({len(X)} rows). Minimum 20 required.",
            }

        # --- Train ---
        try:
            trainer = ModelTrainer(model_type=model_type, random_seed=RANDOM_SEED)
            metrics = trainer.train_and_evaluate(X, y)
        except Exception as e:
            logger.error(f"Training run {run_id} FAILED: {e}")
            return {"run_id": run_id, "status": "FAILED", "error": str(e)}

        # --- Save artifact ---
        artifact_dir = os.path.join(
            os.path.dirname(__file__), "..", "..", "artifacts", "models"
        )
        os.makedirs(artifact_dir, exist_ok=True)

        # Auto-increment version suffix
        existing_versions = [
            f for f in os.listdir(artifact_dir)
            if f.startswith("startup_success_") and f.endswith(".pkl")
        ]
        next_num = len(existing_versions) + 1
        version_tag = version_name or f"startup-success-v{next_num}"
        artifact_filename = f"startup_success_v{next_num}.pkl"
        artifact_path = os.path.join(artifact_dir, artifact_filename)

        import joblib
        bundle = {
            "model": trainer.model,
            "preprocessor": trainer.preprocessor,
            "feature_columns": FEATURE_COLUMNS,
            "model_type": model_type,
            "random_seed": RANDOM_SEED,
            "version": version_tag,
            "metrics": metrics,
            "run_id": run_id,
        }
        joblib.dump(bundle, artifact_path)

        # --- Register in DB ---
        completed_at = datetime.now(timezone.utc)
        duration_s = (completed_at - started_at).total_seconds()

        ml_model = MLModel(
            name="startup-success",
            version=version_tag,
            model_type=model_type,
            framework="xgboost" if model_type == "xgboost" else "sklearn",
            status="candidate",  # requires explicit activation
            artifact_path=artifact_path,
            metrics_json={
                **metrics,
                "training_duration_seconds": round(duration_s, 2),
            },
        )
        self.db.add(ml_model)
        await self.db.commit()
        await self.db.refresh(ml_model)

        if auto_activate:
            await self._activate_model(ml_model.id)

        logger.info(
            f"Training run {run_id} COMPLETED — version={version_tag}, "
            f"acc={metrics.get('accuracy')}, roc_auc={metrics.get('roc_auc')}"
        )

        return {
            "run_id": run_id,
            "status": "COMPLETED",
            "model_id": str(ml_model.id),
            "model_version": version_tag,
            "artifact_path": artifact_path,
            "metrics": metrics,
            "training_samples": metrics.get("training_samples"),
            "started_at": started_at.isoformat(),
            "completed_at": completed_at.isoformat(),
            "duration_seconds": round(duration_s, 2),
        }

    async def _activate_model(self, model_id: uuid.UUID) -> None:
        """Deactivates all other models, sets the given model as active."""
        await self.db.execute(
            update(MLModel)
            .where(MLModel.status == "active")
            .values(status="inactive")
        )
        await self.db.execute(
            update(MLModel)
            .where(MLModel.id == model_id)
            .values(status="active")
        )
        await self.db.commit()
        # Reload the global model loader
        result = await self.db.execute(select(MLModel).where(MLModel.id == model_id))
        ml_model = result.scalars().first()
        if ml_model and ml_model.artifact_path and os.path.exists(ml_model.artifact_path):
            model_loader.reload(ml_model.artifact_path)
