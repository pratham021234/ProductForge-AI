import uuid
from typing import Optional, Dict, Any
from sqlalchemy import String, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.types import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class FeatureMatrix(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_matrices"
    __table_args__ = {'extend_existing': True}

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    feature: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    competitor_support: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB().with_variant(JSON, "sqlite"), nullable=True, default=dict)
    status: Mapped[Optional[str]] = mapped_column(String(50), default="COMPLETED", nullable=True)

    project: Mapped["Project"] = relationship("Project", back_populates="feature_matrices")
