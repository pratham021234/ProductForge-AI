import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Integer, Text, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5ExtractedFeature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_extracted_features"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    problem_solved: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    target_persona: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    source_evidence: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)
    generated_by: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    project: Mapped["Project"] = relationship("Project")
