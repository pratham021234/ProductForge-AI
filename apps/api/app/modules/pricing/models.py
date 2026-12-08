import uuid
from typing import Optional
from sqlalchemy import String, ForeignKey, Boolean, Numeric, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class CompetitorPricing(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitor_pricing"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    competitor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("competitors.id", ondelete="CASCADE"), nullable=False, index=True)
    
    plan_name: Mapped[str] = mapped_column(String(100), nullable=False)
    pricing_model: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    monthly_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    annual_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(10), default="USD")
    
    free_trial: Mapped[bool] = mapped_column(Boolean, default=False)
    freemium: Mapped[bool] = mapped_column(Boolean, default=False)
    
    target_segment: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    project = relationship("Project")
    competitor = relationship("Competitor")

class PricingAnalysis(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "pricing_analysis"

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    
    lowest_price: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    highest_price: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    average_price: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    median_price: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    pricing_model: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    pricing_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    market_position: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    generated_at: Mapped[Optional[str]] = mapped_column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="pricing_analyses")

class PricingSnapshot(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "pricing_snapshots"

    competitor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("competitors.id", ondelete="CASCADE"), nullable=False, index=True)
    snapshot_date: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    monthly_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    annual_price: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    competitor = relationship("Competitor")
