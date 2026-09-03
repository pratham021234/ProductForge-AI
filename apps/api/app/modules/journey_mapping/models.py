import uuid
from typing import Optional, List
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Integer, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class UserJourneyMap(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "user_journey_maps"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, default="User Journey Map")
    summary: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True) # Top friction points, biggest opportunities, etc.
    
    stages: Mapped[List["UserJourneyStage"]] = relationship("UserJourneyStage", back_populates="journey_map", cascade="all, delete-orphan", order_by="UserJourneyStage.position")
    recommendations: Mapped[List["JourneyRecommendation"]] = relationship("JourneyRecommendation", back_populates="journey_map", cascade="all, delete-orphan")

    project: Mapped["Project"] = relationship("Project")


class UserJourneyStage(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "user_journey_stages"

    journey_map_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("user_journey_maps.id", ondelete="CASCADE"), nullable=False, index=True)
    stage_name: Mapped[str] = mapped_column(String(100), nullable=False)
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    
    goals: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    actions: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    pain_points: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    opportunities: Mapped[Optional[list]] = mapped_column(JSONB, nullable=True)
    
    emotional_state: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True) # e.g. {"state": "Excited", "score": 8}
    friction_score: Mapped[Optional[float]] = mapped_column(nullable=True)
    
    journey_map: Mapped["UserJourneyMap"] = relationship("UserJourneyMap", back_populates="stages")


class JourneyRecommendation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "journey_recommendations"

    journey_map_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("user_journey_maps.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False) # e.g. "Retention", "Onboarding"
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[int] = mapped_column(Integer, default=5) # 1-10
    
    journey_map: Mapped["UserJourneyMap"] = relationship("UserJourneyMap", back_populates="recommendations")
