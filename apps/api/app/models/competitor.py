import uuid
from typing import Optional, List
from sqlalchemy import String, Text, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin
from app.models.feature_matrix import FeatureMatrix
from app.modules.pricing.models import PricingAnalysis

class CompetitorAnalysis(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitor_analyses"
    __table_args__ = {'extend_existing': True}

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="PENDING", nullable=False)
    industry: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    market: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

class Competitor(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitors"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    analysis_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("competitor_analyses.id", ondelete="CASCADE"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    target_market: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    project: Mapped["Project"] = relationship("Project", back_populates="competitors")

class CompetitorFeature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitor_features"
    __table_args__ = {'extend_existing': True}

    competitor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("competitors.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    feature_category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_supported: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

class MarketGap(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "market_gaps"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    gap: Mapped[str] = mapped_column(String(255), nullable=False)
    impact: Mapped[str] = mapped_column(Text, nullable=False)
    opportunity_score: Mapped[int] = mapped_column(nullable=False)

    project: Mapped["Project"] = relationship("Project", back_populates="market_gaps")
