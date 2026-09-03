import uuid
from typing import Optional
from sqlalchemy import Float, String, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class FeaturePrioritization(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_prioritizations"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("mvp_features.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    
    # Raw Scores
    reach_score: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    impact_score: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    confidence_score: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    effort_score: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    ease_score: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    
    # Calculated Scores
    rice_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    ice_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    
    # Classifications
    moscow_category: Mapped[str] = mapped_column(String(50), default="Could Have", nullable=False)
    priority_rank: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    feature: Mapped["app.modules.mvp.models.Feature"] = relationship("app.modules.mvp.models.Feature", foreign_keys=[feature_id])
