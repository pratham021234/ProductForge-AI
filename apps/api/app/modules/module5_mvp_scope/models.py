import uuid
from typing import Optional, List
from sqlalchemy import String, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class Module5MVPScope(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_mvp_scopes"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    project: Mapped["Project"] = relationship("Project")
    items: Mapped[List["Module5MVPScopeItem"]] = relationship("Module5MVPScopeItem", back_populates="scope", cascade="all, delete-orphan")


class Module5MVPScopeItem(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module5_mvp_scope_items"

    mvp_scope_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module5_mvp_scopes.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False) # BUILD_NOW, BUILD_LATER, AVOID
    reasoning: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    priority_score: Mapped[int] = mapped_column(Integer, default=0)

    scope: Mapped["Module5MVPScope"] = relationship("Module5MVPScope", back_populates="items")
