from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class CostEstimation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "cost_estimations"

    organization_id = Column(ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=True)
    project_id = Column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    
    timeline_months = Column(Integer, nullable=False)
    team_size = Column(Integer, nullable=False)
    budget = Column(Float, nullable=False)
    cloud_cost = Column(Float, nullable=False)
    maintenance_cost = Column(Float, nullable=False)
    risk_buffer = Column(Float, nullable=False)
    
    # Store detailed breakdown and extra LLM output
    report = Column(JSONB, nullable=False)
