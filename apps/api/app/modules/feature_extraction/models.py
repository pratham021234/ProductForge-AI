import uuid
from typing import Optional, List
from sqlalchemy import String, Text, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class FeatureExtraction(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_extractions"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    generation_status: Mapped[str] = mapped_column(String(50), default="pending", index=True) # pending, processing, completed, failed
    generated_at: Mapped[Optional[str]] = mapped_column(String(255), nullable=True) # Timestamp of completion

    project: Mapped["Project"] = relationship("Project")
    features: Mapped[List["ExtractedFeature"]] = relationship("ExtractedFeature", back_populates="extraction", cascade="all, delete-orphan")


class ExtractedFeature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "extracted_features"

    extraction_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("feature_extractions.id", ondelete="CASCADE"), nullable=False, index=True)
    
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    feature_description: Mapped[Text] = mapped_column(Text, nullable=False)
    feature_category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    
    business_value: Mapped[int] = mapped_column(Integer, nullable=False)
    user_value: Mapped[int] = mapped_column(Integer, nullable=False)
    innovation_score: Mapped[int] = mapped_column(Integer, nullable=False)
    confidence_score: Mapped[int] = mapped_column(Integer, nullable=False)
    
    reasoning: Mapped[Text] = mapped_column(Text, nullable=False)

    extraction: Mapped["FeatureExtraction"] = relationship("FeatureExtraction", back_populates="features")
