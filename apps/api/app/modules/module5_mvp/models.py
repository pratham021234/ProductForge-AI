import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Integer, Text, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5MVPPlan(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_mvp_plans"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="draft", nullable=False)

    project: Mapped["Project"] = relationship("Project")
    feature_candidates: Mapped[List["Module5FeatureCandidate"]] = relationship("Module5FeatureCandidate", back_populates="mvp_plan", cascade="all, delete-orphan")


class Module5FeatureCandidate(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_feature_candidates"

    mvp_plan_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_mvp_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    source: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    mvp_plan: Mapped["Module5MVPPlan"] = relationship("Module5MVPPlan", back_populates="feature_candidates")
    priority: Mapped[Optional["app.modules.module5_mvp.models.Module5FeaturePriority"]] = relationship("app.modules.module5_mvp.models.Module5FeaturePriority", back_populates="feature_candidate", uselist=False, cascade="all, delete-orphan")


class Module5FeaturePriority(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_mvp_feature_priorities"
    __table_args__ = {'extend_existing': True}

    feature_candidate_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("module5_feature_candidates.id", ondelete="CASCADE"), nullable=True, index=True, unique=True)
    
    rice_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    ice_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    moscow_category: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    priority_rank: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    feature_candidate: Mapped["Module5FeatureCandidate"] = relationship("Module5FeatureCandidate", back_populates="priority")
