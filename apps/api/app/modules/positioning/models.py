import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Numeric, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class PositioningReport(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "positioning_reports"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    generated_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    positioning_statement: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    unique_value_proposition: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    executive_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    strategic_recommendations: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    advantages: Mapped[List["CompetitiveAdvantage"]] = relationship("CompetitiveAdvantage", back_populates="report", cascade="all, delete-orphan")
    differentiators: Mapped[List["Differentiator"]] = relationship("Differentiator", back_populates="report", cascade="all, delete-orphan")
    market_positions: Mapped[List["MarketPosition"]] = relationship("MarketPosition", back_populates="report", cascade="all, delete-orphan")
    moats: Mapped[List["CompetitiveMoat"]] = relationship("CompetitiveMoat", back_populates="report", cascade="all, delete-orphan")


class CompetitiveAdvantage(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitive_advantages"

    positioning_report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("positioning_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    score: Mapped[float] = mapped_column(Numeric(precision=3, scale=1), nullable=False)

    report: Mapped["PositioningReport"] = relationship("PositioningReport", back_populates="advantages")


class Differentiator(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "differentiators"

    positioning_report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("positioning_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    importance_score: Mapped[float] = mapped_column(Numeric(precision=3, scale=1), nullable=False)

    report: Mapped["PositioningReport"] = relationship("PositioningReport", back_populates="differentiators")


class MarketPosition(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "market_positions"

    positioning_report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("positioning_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    position_category: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    confidence_score: Mapped[float] = mapped_column(Numeric(precision=3, scale=1), nullable=False)

    report: Mapped["PositioningReport"] = relationship("PositioningReport", back_populates="market_positions")


class CompetitiveMoat(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitive_moats"

    positioning_report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("positioning_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    moat_type: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    strength_score: Mapped[float] = mapped_column(Numeric(precision=3, scale=1), nullable=False)

    report: Mapped["PositioningReport"] = relationship("PositioningReport", back_populates="moats")
