from sqlalchemy import String, Integer, Text, ForeignKey, JSON
from sqlalchemy.orm import mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class ReportExecutiveAnalysis(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "report_executive_analyses"
    
    report_id = mapped_column(ForeignKey("reports.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    overall_score = mapped_column(Integer, nullable=True)
    decision = mapped_column(String, nullable=True)
    confidence = mapped_column(String, nullable=True)
    generation_status = mapped_column(String, default="PENDING", nullable=False)
    
    executive_summary = mapped_column(Text, nullable=True)
    score_breakdown = mapped_column(JSONB, nullable=True)
    opportunities = mapped_column(JSONB, nullable=True)
    risks = mapped_column(JSONB, nullable=True)
    strategic_recommendations = mapped_column(JSONB, nullable=True)
    product_positioning = mapped_column(JSONB, nullable=True)
    why_product_could_win = mapped_column(JSONB, nullable=True)
    why_product_could_fail = mapped_column(JSONB, nullable=True)
    recommended_next_steps = mapped_column(JSONB, nullable=True)

    report = relationship("Report", back_populates="executive_analysis")
