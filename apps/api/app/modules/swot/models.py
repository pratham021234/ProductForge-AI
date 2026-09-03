import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Numeric, DateTime, func, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class SWOTCategory(str, enum.Enum):
    STRENGTH = "STRENGTH"
    WEAKNESS = "WEAKNESS"
    OPPORTUNITY = "OPPORTUNITY"
    THREAT = "THREAT"

class SWOTAnalysis(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "swot_analyses"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    competitor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("competitors.id", ondelete="CASCADE"), nullable=False, index=True)
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    items: Mapped[List["SWOTItem"]] = relationship("SWOTItem", back_populates="analysis", cascade="all, delete-orphan")

class SWOTItem(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "swot_items"

    swot_analysis_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("swot_analyses.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[SWOTCategory] = mapped_column(Enum(SWOTCategory), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    confidence_score: Mapped[Optional[float]] = mapped_column(Numeric(precision=3, scale=1), nullable=True)
    reasoning: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    analysis: Mapped["SWOTAnalysis"] = relationship("SWOTAnalysis", back_populates="items")
