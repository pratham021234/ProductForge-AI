import uuid
from typing import Optional
from datetime import datetime
from sqlalchemy import String, Text, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Project(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "projects"

    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    industry: Mapped[Optional[str]] = mapped_column(String(100), index=True, nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(100), index=True, nullable=True)
    target_market: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="Draft", index=True, nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, index=True, nullable=False)
    
    deleted_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    updated_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    organization: Mapped["Organization"] = relationship("Organization")
    creator: Mapped["User"] = relationship("User", foreign_keys=[created_by])
    updater: Mapped["User"] = relationship("User", foreign_keys=[updated_by])
    idea_validations: Mapped[list["IdeaValidation"]] = relationship("IdeaValidation", back_populates="project", cascade="all, delete-orphan")
    competitors: Mapped[list["Competitor"]] = relationship("Competitor", back_populates="project", cascade="all, delete-orphan")
    pricing_analyses: Mapped[list["PricingAnalysis"]] = relationship("PricingAnalysis", back_populates="project", cascade="all, delete-orphan")
    feature_matrices: Mapped[list["FeatureMatrix"]] = relationship("FeatureMatrix", back_populates="project", cascade="all, delete-orphan")
    market_gaps: Mapped[list["MarketGap"]] = relationship("MarketGap", back_populates="project", cascade="all, delete-orphan")

    personas: Mapped[list["Persona"]] = relationship("Persona", back_populates="project", cascade="all, delete-orphan")
    icps: Mapped[list["ICP"]] = relationship("ICP", back_populates="project", cascade="all, delete-orphan")
    jtbds: Mapped[list["JTBD"]] = relationship("JTBD", back_populates="project", cascade="all, delete-orphan")
    user_journeys: Mapped[list["UserJourney"]] = relationship("UserJourney", back_populates="project", cascade="all, delete-orphan")
    reports: Mapped[list["Report"]] = relationship("Report", back_populates="project", cascade="all, delete-orphan")
