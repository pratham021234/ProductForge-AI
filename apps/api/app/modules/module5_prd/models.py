import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Text, Boolean, Integer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5FeaturePRD(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_feature_prds"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_extracted_features.id", ondelete="SET NULL"), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    
    purpose: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    problem_statement: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    business_value: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    functional_requirements: Mapped[list] = mapped_column(JSONB, default=list)
    non_functional_requirements: Mapped[list] = mapped_column(JSONB, default=list)
    success_metrics: Mapped[list] = mapped_column(JSONB, default=list)
    dependencies: Mapped[list] = mapped_column(JSONB, default=list)
    risks: Mapped[list] = mapped_column(JSONB, default=list)
    future_enhancements: Mapped[list] = mapped_column(JSONB, default=list)

    generated_by_ai: Mapped[bool] = mapped_column(Boolean, default=True)
    generation_version: Mapped[int] = mapped_column(Integer, default=1)

    project: Mapped["Project"] = relationship("Project")
    feature: Mapped["Module5ExtractedFeature"] = relationship("Module5ExtractedFeature")
    
    user_stories: Mapped[List["Module5PRDUserStory"]] = relationship("Module5PRDUserStory", back_populates="prd", cascade="all, delete-orphan")
    acceptance_criteria: Mapped[List["Module5PRDAcceptanceCriteria"]] = relationship("Module5PRDAcceptanceCriteria", back_populates="prd", cascade="all, delete-orphan")
    versions: Mapped[List["Module5PRDVersion"]] = relationship("Module5PRDVersion", back_populates="prd", cascade="all, delete-orphan")


class Module5PRDUserStory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_prd_user_stories"

    prd_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_feature_prds.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(50), default="Medium")

    prd: Mapped["Module5FeaturePRD"] = relationship("Module5FeaturePRD", back_populates="user_stories")


class Module5PRDAcceptanceCriteria(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_prd_acceptance_criteria"

    prd_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_feature_prds.id", ondelete="CASCADE"), nullable=False, index=True)
    criterion: Mapped[str] = mapped_column(Text, nullable=False)

    prd: Mapped["Module5FeaturePRD"] = relationship("Module5FeaturePRD", back_populates="acceptance_criteria")


class Module5PRDVersion(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_prd_versions"

    prd_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_feature_prds.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    change_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    prd: Mapped["Module5FeaturePRD"] = relationship("Module5FeaturePRD", back_populates="versions")
