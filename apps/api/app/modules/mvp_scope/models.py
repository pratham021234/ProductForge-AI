import uuid
from typing import List, Optional
from sqlalchemy import String, ForeignKey, Integer, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class MVPScope(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "mvp_scopes"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    generated_at: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Summary Insights from AI
    insights: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    project: Mapped["Project"] = relationship("Project")
    decisions: Mapped[List["ScopeFeatureDecision"]] = relationship("ScopeFeatureDecision", back_populates="scope", cascade="all, delete-orphan")


class ScopeFeatureDecision(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "scope_feature_decisions"

    scope_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("mvp_scopes.id", ondelete="CASCADE"), nullable=False, index=True)
    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("mvp_features.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    
    decision: Mapped[str] = mapped_column(String(50), nullable=False, index=True) # "Build Now", "Build Later", "Don't Build"
    reason: Mapped[Text] = mapped_column(Text, nullable=False)
    
    priority_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    scope: Mapped["MVPScope"] = relationship("MVPScope", back_populates="decisions")
    feature: Mapped["app.modules.mvp.models.Feature"] = relationship("app.modules.mvp.models.Feature", foreign_keys=[feature_id])
