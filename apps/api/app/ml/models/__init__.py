import uuid
from sqlalchemy import String, ForeignKey, Boolean, Text, UniqueConstraint, Float, Integer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin
from app.models.project import Project
from app.models.organization import Organization

class MLModel(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ml_models"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    model_type: Mapped[str] = mapped_column(String(100), nullable=False)
    framework: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="draft")
    training_dataset: Mapped[str] = mapped_column(String(255), nullable=True)
    metrics_json: Mapped[dict] = mapped_column(JSONB, nullable=True)
    artifact_path: Mapped[str] = mapped_column(String(500), nullable=True)

    __table_args__ = (
        UniqueConstraint('name', 'version', name='uq_ml_model_name_version'),
    )

class MLPrediction(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ml_predictions"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=True, index=True)
    model_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ml_models.id", ondelete="SET NULL"), nullable=True, index=True)
    
    prediction_score: Mapped[float] = mapped_column(Float, nullable=True)
    confidence_score: Mapped[float] = mapped_column(Float, nullable=True)
    risk_level: Mapped[str] = mapped_column(String(50), nullable=True)
    
    organization: Mapped["Organization"] = relationship("Organization")
    project: Mapped["Project"] = relationship("Project")
    model: Mapped["MLModel"] = relationship("MLModel")

class MLPredictionFeature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "prediction_features"

    prediction_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ml_predictions.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    feature_value: Mapped[str] = mapped_column(Text, nullable=False)
    feature_type: Mapped[str] = mapped_column(String(50), nullable=False)
    
    prediction: Mapped["MLPrediction"] = relationship("MLPrediction", backref="features")

class MLPredictionHistory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "prediction_history"

    prediction_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ml_predictions.id", ondelete="CASCADE"), nullable=False, index=True)
    action: Mapped[str] = mapped_column(String(255), nullable=False)
    details: Mapped[dict] = mapped_column(JSONB, nullable=True)
    
    prediction: Mapped["MLPrediction"] = relationship("MLPrediction", backref="history")

class DatasetUpload(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "dataset_uploads"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=True, index=True)
    
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    original_format: Mapped[str] = mapped_column(String(50), nullable=False)
    total_rows: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    valid_rows: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    invalid_rows: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    upload_status: Mapped[str] = mapped_column(String(50), nullable=False, default="pending")
    
    processed_datasets: Mapped[list["ProcessedDataset"]] = relationship("ProcessedDataset", back_populates="dataset_upload", cascade="all, delete-orphan")
    validation_logs: Mapped[list["DatasetValidationLog"]] = relationship("DatasetValidationLog", back_populates="dataset_upload", cascade="all, delete-orphan")

class ProcessedDataset(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "processed_datasets"

    dataset_upload_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("dataset_uploads.id", ondelete="CASCADE"), nullable=False, index=True)
    processed_file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    preprocessing_steps: Mapped[dict] = mapped_column(JSONB, nullable=True)
    feature_count: Mapped[int] = mapped_column(Integer, nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, nullable=False)
    
    dataset_upload: Mapped["DatasetUpload"] = relationship("DatasetUpload", back_populates="processed_datasets")

class DatasetValidationLog(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "dataset_validation_logs"

    dataset_upload_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("dataset_uploads.id", ondelete="CASCADE"), nullable=False, index=True)
    row_number: Mapped[int] = mapped_column(Integer, nullable=False)
    field_name: Mapped[str] = mapped_column(String(100), nullable=False)
    validation_error: Mapped[str] = mapped_column(Text, nullable=False)
    
    dataset_upload: Mapped["DatasetUpload"] = relationship("DatasetUpload", back_populates="validation_logs")

class MLExplanation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ml_explanations"

    prediction_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ml_predictions.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    risk_analysis: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations: Mapped[list] = mapped_column(JSONB, nullable=False)
    
    prediction: Mapped["MLPrediction"] = relationship("MLPrediction", backref="explanation")

class MLFeatureImportance(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ml_feature_importance"

    prediction_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ml_predictions.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    importance_score: Mapped[float] = mapped_column(Float, nullable=False)
    direction: Mapped[str] = mapped_column(String(50), nullable=False) # positive, negative, neutral
    
    prediction: Mapped["MLPrediction"] = relationship("MLPrediction", backref="feature_importances")
