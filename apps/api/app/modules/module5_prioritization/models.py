import uuid
from typing import Optional
from sqlalchemy import String, ForeignKey, Integer, Float, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5PriorityRun(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_priority_runs"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    total_features: Mapped[int] = mapped_column(Integer, default=0)
    generated_by: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    completed_at: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    project: Mapped["Project"] = relationship("Project")


class Module5FeaturePriority(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_feature_priorities"
    __table_args__ = {'extend_existing': True}

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_extracted_features.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    
    rice_reach: Mapped[float] = mapped_column(Float, default=0.0)
    rice_impact: Mapped[float] = mapped_column(Float, default=0.0)
    rice_confidence: Mapped[float] = mapped_column(Float, default=0.0)
    rice_effort: Mapped[float] = mapped_column(Float, default=0.0)
    rice_score: Mapped[float] = mapped_column(Float, default=0.0)

    ice_impact: Mapped[float] = mapped_column(Float, default=0.0)
    ice_confidence: Mapped[float] = mapped_column(Float, default=0.0)
    ice_ease: Mapped[float] = mapped_column(Float, default=0.0)
    ice_score: Mapped[float] = mapped_column(Float, default=0.0)

    moscow_category: Mapped[str] = mapped_column(String(50), default="Could Have")
    priority_rank: Mapped[int] = mapped_column(Integer, default=0)
    ai_reasoning: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    feature: Mapped["Module5ExtractedFeature"] = relationship("Module5ExtractedFeature")
