import uuid
from typing import List
from sqlalchemy import String, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5Report(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_reports"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    report_type: Mapped[str] = mapped_column(String(100), default="founder_report")
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    # Store the compiled markdown directly so we don't have to re-fetch and re-generate on every read
    compiled_markdown: Mapped[str] = mapped_column(Text, nullable=False)

    project: Mapped["Project"] = relationship("Project")
    exports: Mapped[List["Module5ReportExport"]] = relationship("Module5ReportExport", back_populates="report", cascade="all, delete-orphan")


class Module5ReportExport(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_report_exports"

    report_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    export_type: Mapped[str] = mapped_column(String(50), nullable=False) # 'PDF', 'MD', 'JSON'
    file_path: Mapped[str] = mapped_column(String(1024), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="PENDING") # 'PENDING', 'COMPLETED', 'FAILED'

    report: Mapped["Module5Report"] = relationship("Module5Report", back_populates="exports")
