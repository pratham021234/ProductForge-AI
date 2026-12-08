import uuid
from typing import Optional
from sqlalchemy import String, Text, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Report(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "reports"

    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="DRAFT", nullable=False, index=True)
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    current_version_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("report_versions.id", ondelete="SET NULL", use_alter=True), nullable=True)
    completion_percentage: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    
    metadata_: Mapped[dict] = mapped_column("metadata", JSONB, default={}, nullable=False)
    sections: Mapped[dict] = mapped_column(JSONB, default={}, nullable=False)
    
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    updated_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    project: Mapped["Project"] = relationship("Project", back_populates="reports")
    creator: Mapped["User"] = relationship("User", foreign_keys=[created_by])
    updater: Mapped["User"] = relationship("User", foreign_keys=[updated_by])
    
    executive_analysis: Mapped["ReportExecutiveAnalysis"] = relationship("ReportExecutiveAnalysis", back_populates="report", uselist=False, cascade="all, delete-orphan")
    shares: Mapped[list["ReportShare"]] = relationship("ReportShare", back_populates="report", cascade="all, delete-orphan")
    versions: Mapped[list["ReportVersion"]] = relationship("ReportVersion", back_populates="report", cascade="all, delete-orphan", foreign_keys="ReportVersion.report_id")

class ReportVersion(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "report_versions"

    report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    version_label: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    sections: Mapped[dict] = mapped_column(JSONB, default={}, nullable=False)
    executive_analysis: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)
    
    status: Mapped[str] = mapped_column(String(50), default="COMPLETED", nullable=False)
    change_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    report: Mapped["Report"] = relationship("Report", back_populates="versions", foreign_keys=[report_id])
    creator: Mapped["User"] = relationship("User", foreign_keys=[created_by])


class ReportShare(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "report_shares"

    report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True)
    share_token: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    enabled: Mapped[bool] = mapped_column(default=True, nullable=False)
    
    # Optional expiration
    expires_at = mapped_column(String(50), nullable=True) # ISO format or could be DateTime
    
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    report: Mapped["Report"] = relationship("Report", back_populates="shares")
    creator: Mapped["User"] = relationship("User", foreign_keys=[created_by])
