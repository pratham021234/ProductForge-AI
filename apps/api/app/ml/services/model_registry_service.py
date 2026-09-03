import uuid
import os
import logging
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update
from fastapi import HTTPException

from app.ml.models import MLModel
from app.ml.inference.model_loader import model_loader

logger = logging.getLogger(__name__)


class ModelRegistryService:
    """CRUD operations for the ML model registry."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def list_models(self, skip: int = 0, limit: int = 50) -> List[Dict[str, Any]]:
        result = await self.db.execute(
            select(MLModel).order_by(MLModel.created_at.desc()).offset(skip).limit(limit)
        )
        models = result.scalars().all()
        return [self._to_dict(m) for m in models]

    async def get_model(self, model_id: uuid.UUID) -> Dict[str, Any]:
        result = await self.db.execute(select(MLModel).where(MLModel.id == model_id))
        m = result.scalars().first()
        if not m:
            raise HTTPException(status_code=404, detail="Model not found.")
        return self._to_dict(m)

    async def get_active_model(self) -> Dict[str, Any]:
        result = await self.db.execute(
            select(MLModel).where(MLModel.status == "active").order_by(MLModel.created_at.desc())
        )
        m = result.scalars().first()
        if not m:
            raise HTTPException(status_code=404, detail="No active model found. Train and activate a model first.")
        return self._to_dict(m)

    async def activate_model(self, model_id: uuid.UUID) -> Dict[str, Any]:
        # Check model exists
        result = await self.db.execute(select(MLModel).where(MLModel.id == model_id))
        m = result.scalars().first()
        if not m:
            raise HTTPException(status_code=404, detail="Model not found.")

        # Validate artifact exists
        if not m.artifact_path or not os.path.exists(m.artifact_path):
            raise HTTPException(
                status_code=400,
                detail=f"Artifact file missing at {m.artifact_path}. Cannot activate."
            )

        # Deactivate all others
        await self.db.execute(
            update(MLModel).where(MLModel.status == "active").values(status="inactive")
        )

        # Activate target
        await self.db.execute(
            update(MLModel).where(MLModel.id == model_id).values(status="active")
        )
        await self.db.commit()

        # Reload the global model cache
        try:
            model_loader.reload(m.artifact_path)
            logger.info(f"Model {m.version} activated and loader refreshed.")
        except Exception as e:
            logger.error(f"Model activated in DB but loader refresh failed: {e}")

        await self.db.refresh(m)
        return {**self._to_dict(m), "message": f"Model {m.version} is now active."}

    async def deactivate_model(self, model_id: uuid.UUID) -> Dict[str, Any]:
        result = await self.db.execute(select(MLModel).where(MLModel.id == model_id))
        m = result.scalars().first()
        if not m:
            raise HTTPException(status_code=404, detail="Model not found.")

        await self.db.execute(
            update(MLModel).where(MLModel.id == model_id).values(status="inactive")
        )
        await self.db.commit()
        await self.db.refresh(m)
        return {**self._to_dict(m), "message": f"Model {m.version} deactivated."}

    @staticmethod
    def _to_dict(m: MLModel) -> Dict[str, Any]:
        metrics = m.metrics_json or {}
        return {
            "id": str(m.id),
            "name": m.name,
            "version": m.version,
            "model_type": m.model_type,
            "framework": m.framework,
            "status": m.status,
            "artifact_path": m.artifact_path,
            "is_active": m.status == "active",
            "accuracy": metrics.get("accuracy"),
            "precision": metrics.get("precision"),
            "recall": metrics.get("recall"),
            "f1_score": metrics.get("f1_score"),
            "roc_auc": metrics.get("roc_auc"),
            "cv_mean_accuracy": metrics.get("cv_mean_accuracy"),
            "training_samples": metrics.get("training_samples"),
            "feature_count": metrics.get("feature_count"),
            "training_duration_seconds": metrics.get("training_duration_seconds"),
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
