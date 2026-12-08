from sqlalchemy import Column, Float, String, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class StartupPrediction(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "startup_predictions"

    organization_id = Column(ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=True)
    project_id = Column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    
    success_probability = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)
    risk_level = Column(String(50), nullable=False)
    
    # ML reasoning and exact feature values
    prediction_details = Column(JSONB, nullable=False)
    
    model_version = Column(String(50), nullable=False)
