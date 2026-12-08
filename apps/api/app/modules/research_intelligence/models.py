import uuid
from typing import Optional
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class ResearchInsight(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "research_insights"

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    
    top_pain_point: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    biggest_opportunity: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    primary_buyer: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    primary_goal: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    positioning: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    customer_maturity: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Store strategic recommendations
    recommendations_json: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    project: Mapped["Project"] = relationship("Project")
