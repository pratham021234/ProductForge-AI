import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class ReleasePlan(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "release_plans"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    planning_method: Mapped[str] = mapped_column(String(50), default="ai_deterministic", nullable=False)

    project: Mapped["Project"] = relationship("Project")
    releases: Mapped[List["Release"]] = relationship("Release", back_populates="release_plan", cascade="all, delete-orphan")


class Release(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "releases"

    release_plan_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("release_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    version: Mapped[str] = mapped_column(String(50), nullable=False) # e.g., "1.0"
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    goal: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    start_date: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    target_date: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="planned", nullable=False) # planned, active, completed

    release_plan: Mapped["ReleasePlan"] = relationship("ReleasePlan", back_populates="releases")
    features: Mapped[List["ReleaseFeature"]] = relationship("ReleaseFeature", back_populates="release", cascade="all, delete-orphan")
    milestones: Mapped[List["Milestone"]] = relationship("Milestone", back_populates="release", cascade="all, delete-orphan")
    sprints: Mapped[List["Sprint"]] = relationship("Sprint", back_populates="release", cascade="all, delete-orphan")


class ReleaseFeature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "release_features"

    release_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("releases.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("mvp_features.id", ondelete="CASCADE"), nullable=False, index=True)
    
    priority_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_effort: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    sequence: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    release: Mapped["Release"] = relationship("Release", back_populates="features")
    feature: Mapped["app.modules.mvp.models.Feature"] = relationship("app.modules.mvp.models.Feature", foreign_keys=[feature_id])


class Milestone(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "milestones"

    release_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("releases.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    target_date: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="planned", nullable=False)

    release: Mapped["Release"] = relationship("Release", back_populates="milestones")


class Sprint(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "sprints"

    release_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("releases.id", ondelete="CASCADE"), nullable=False, index=True)
    sprint_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    duration_weeks: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    objective: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    release: Mapped["Release"] = relationship("Release", back_populates="sprints")
