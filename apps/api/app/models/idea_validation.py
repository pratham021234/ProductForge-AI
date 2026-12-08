import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Integer, DateTime, JSON, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class IdeaValidation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "idea_validations"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    
    # 6 Core Validation Metric Scores (0-100)
    validation_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True) # Overall Validation Score
    market_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)     # Market Opportunity Score
    pain_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)       # Problem Severity Score
    competition_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True) # Competition Score
    demand_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)    # Demand Score
    risk_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)      # Failure Risk Score
    
    confidence_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True, default=0.92) # AI Confidence (e.g. 0.94)
    current_version_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    
    executive_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Lists of insights
    strengths: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    risks: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    suggestions: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    detailed_metrics: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True, default=dict)
    
    project: Mapped["Project"] = relationship("Project", back_populates="idea_validations")
    versions: Mapped[List["ValidationVersion"]] = relationship("ValidationVersion", back_populates="validation", cascade="all, delete-orphan", order_by="desc(ValidationVersion.version_number)")


class ValidationVersion(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "validation_versions"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    validation_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("idea_validations.id", ondelete="CASCADE"), index=True, nullable=True)
    
    version_number: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    mode: Mapped[str] = mapped_column(String(50), default="standard", nullable=False) # "quick", "standard", "deep"
    
    # Scores
    validation_score: Mapped[int] = mapped_column(Integer, nullable=False)
    market_score: Mapped[int] = mapped_column(Integer, nullable=False)
    pain_score: Mapped[int] = mapped_column(Integer, nullable=False)
    competition_score: Mapped[int] = mapped_column(Integer, nullable=False)
    demand_score: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, default=0.92, nullable=False)
    
    executive_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    strengths: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    risks: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    suggestions: Mapped[Optional[list]] = mapped_column(JSON, nullable=True, default=list)
    detailed_metrics: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True, default=dict)
    
    # Input snapshots
    inputs: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True, default=dict)
    change_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    validation: Mapped[Optional["IdeaValidation"]] = relationship("IdeaValidation", back_populates="versions")

ValidationReport = IdeaValidation

