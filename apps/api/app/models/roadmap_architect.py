import uuid
from sqlalchemy import Column, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class RoadmapResult(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "roadmap_results"

    organization_id = Column(ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=True)
    project_id = Column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    
    # Store the deeply nested JSON structure representing the complete roadmap 
    # (quarters, sprints, milestones, timeline, recommendations)
    generated_content = Column(JSONB, nullable=False)
    metadata_info = Column(JSONB, nullable=True)  # renamed from metadata as metadata is reserved in sqlalchemy Base


class ArchitectureResult(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "architecture_results"

    organization_id = Column(ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=True)
    project_id = Column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    
    # Store the deeply nested JSON structure representing the complete architecture
    # (tech_stack, database_design, er_diagram, api_design, system_architecture, infrastructure, recommendations)
    generated_content = Column(JSONB, nullable=False)
    metadata_info = Column(JSONB, nullable=True)  # renamed from metadata
