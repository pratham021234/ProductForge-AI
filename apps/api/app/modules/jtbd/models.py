import uuid
from typing import Optional
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class JTBDReport(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "jtbd_reports"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    functional_jobs: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    emotional_jobs: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    social_jobs: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    
    pain_points: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    desired_outcomes: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    
    alternatives: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    opportunities: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    recommendations: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    generated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    project: Mapped["Project"] = relationship("Project")
    creator: Mapped["User"] = relationship("User", foreign_keys=[created_by])
