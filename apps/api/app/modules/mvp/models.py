import uuid
from typing import Optional, List
from sqlalchemy import String, Text, ForeignKey, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class MVPPlan(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "mvp_plans"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    title: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="draft", index=True) # draft, active, archived
    version: Mapped[int] = mapped_column(Integer, default=1)
    
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    project: Mapped["Project"] = relationship("Project")
    organization: Mapped["Organization"] = relationship("Organization")
    feature_groups: Mapped[List["FeatureGroup"]] = relationship("FeatureGroup", back_populates="mvp_plan", cascade="all, delete-orphan", order_by="FeatureGroup.display_order")


class FeatureGroup(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_groups"

    mvp_plan_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("mvp_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    mvp_plan: Mapped["app.modules.mvp.models.MVPPlan"] = relationship("app.modules.mvp.models.MVPPlan", back_populates="feature_groups")
    features: Mapped[List["app.modules.mvp.models.Feature"]] = relationship("app.modules.mvp.models.Feature", back_populates="feature_group", cascade="all, delete-orphan", order_by="app.modules.mvp.models.Feature.display_order", foreign_keys="[app.modules.mvp.models.Feature.feature_group_id]")


class Feature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "mvp_features"
    __table_args__ = {'extend_existing': True}

    group_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("feature_groups.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_group_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("feature_groups.id", ondelete="CASCADE"), nullable=False, index=True)
    
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    priority: Mapped[str] = mapped_column(String(50), default="medium") # low, medium, high, critical
    estimated_effort: Mapped[Optional[str]] = mapped_column(String(50), nullable=True) # xs, s, m, l, xl
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    feature_group: Mapped["FeatureGroup"] = relationship("FeatureGroup", back_populates="features", foreign_keys=[feature_group_id])
