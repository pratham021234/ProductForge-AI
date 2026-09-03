import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Integer, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class PRDDocument(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "prd_documents"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    version: Mapped[str] = mapped_column(String(50), default="1.0", nullable=False)
    generated_by: Mapped[str] = mapped_column(String(255), nullable=False)
    generated_at: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="draft", nullable=False)
    markdown_content: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pdf_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    docx_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    project: Mapped["Project"] = relationship("Project")
    sections: Mapped[List["PRDSection"]] = relationship("PRDSection", back_populates="prd", cascade="all, delete-orphan")
    exports: Mapped[List["PRDExport"]] = relationship("PRDExport", back_populates="prd", cascade="all, delete-orphan")


class PRDSection(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "prd_sections"

    prd_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("prd_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    section_name: Mapped[str] = mapped_column(String(255), nullable=False)
    section_order: Mapped[int] = mapped_column(Integer, nullable=False)
    content: Mapped[dict] = mapped_column(JSON, nullable=False) # Store the structured AI output for this section

    prd: Mapped["PRDDocument"] = relationship("PRDDocument", back_populates="sections")


class PRDExport(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "prd_exports"

    prd_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("prd_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    export_type: Mapped[str] = mapped_column(String(50), nullable=False) # pdf, docx, markdown
    file_path: Mapped[str] = mapped_column(Text, nullable=False)
    generated_at: Mapped[str] = mapped_column(String(255), nullable=False)

    prd: Mapped["PRDDocument"] = relationship("PRDDocument", back_populates="exports")
