import uuid
from typing import List
from sqlalchemy import String, ForeignKey, Boolean, Text, Integer, UniqueConstraint, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin
from app.models.project import Project
from app.models.user import User

class Module6Architecture(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architectures"

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    project: Mapped["Project"] = relationship("Project")

    __table_args__ = (
        UniqueConstraint('project_id', 'version', name='uq_module6_architecture_version_per_project'),
    )

class Module6ArchitectureStack(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_stacks"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    industry: Mapped[str] = mapped_column(String(255), nullable=False)
    project_type: Mapped[str] = mapped_column(String(255), nullable=False)
    expected_users: Mapped[str] = mapped_column(String(255), nullable=False)
    budget: Mapped[str] = mapped_column(String(255), nullable=False)
    team_size: Mapped[str] = mapped_column(String(255), nullable=False)
    
    product_description: Mapped[str] = mapped_column(Text, nullable=True)
    ai_requirements: Mapped[str] = mapped_column(String(255), nullable=True)
    scale_requirements: Mapped[str] = mapped_column(String(255), nullable=True)
    compliance_requirements: Mapped[str] = mapped_column(String(255), nullable=True)
    
    recommendation: Mapped[dict] = mapped_column(JSONB, nullable=True)
    confidence_score: Mapped[float] = mapped_column(Float, nullable=True)
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="stack")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureSchema(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_schemas"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    additional_requirements: Mapped[str] = mapped_column(Text, nullable=True)
    schema_json: Mapped[dict] = mapped_column(JSONB, nullable=False)
    sql_ddl: Mapped[str] = mapped_column(Text, nullable=False)
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="db_schema")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureERDiagram(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_er_diagrams"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    mermaid_code: Mapped[str] = mapped_column(Text, nullable=False)
    diagram_metadata: Mapped[dict] = mapped_column(JSONB, nullable=False)
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="er_diagram")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureApiSpec(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_api_specs"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    openapi_version: Mapped[str] = mapped_column(String(20), default="3.1.0")
    specification_json: Mapped[dict] = mapped_column(JSONB, nullable=False)
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="api_spec")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureSystemSpec(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_system_specs"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    architecture_json: Mapped[dict] = mapped_column(JSONB, nullable=False)
    mermaid_code: Mapped[str] = mapped_column(Text, nullable=False)
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="system_spec")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureInfrastructure(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_infrastructures"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    profile: Mapped[str] = mapped_column(String(50), nullable=False) # 'small', 'growth', 'enterprise'
    fit_score: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_monthly_min: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_monthly_max: Mapped[int] = mapped_column(Integer, nullable=False)
    
    recommendation_data: Mapped[dict] = mapped_column(JSONB, nullable=False)
    architecture_diagram: Mapped[str] = mapped_column(Text, nullable=False)
    deployment_plan: Mapped[dict] = mapped_column(JSONB, nullable=False)
    security_recommendations: Mapped[dict] = mapped_column(JSONB, nullable=False)
    scalability_strategy: Mapped[dict] = mapped_column(JSONB, nullable=False)
    disaster_recovery: Mapped[dict] = mapped_column(JSONB, nullable=False)
    
    user_overrides: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    __table_args__ = (
        UniqueConstraint('architecture_id', 'profile', name='uq_module6_arch_infra_profile'),
    )
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="infrastructure_profiles")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureReview(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_reviews"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    security_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    scalability_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    reliability_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    performance_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    infrastructure_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    ai_safety_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    overall_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    
    confidence: Mapped[str] = mapped_column(String(50), nullable=False) # 'low', 'medium', 'high'
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="completed") # 'pending', 'running', 'completed', 'failed'
    
    findings: Mapped[List["Module6ArchitectureReviewFinding"]] = relationship("Module6ArchitectureReviewFinding", back_populates="review", cascade="all, delete-orphan")
    recommendations: Mapped[List["Module6ArchitectureReviewRecommendation"]] = relationship("Module6ArchitectureReviewRecommendation", back_populates="review", cascade="all, delete-orphan")

    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="reviews")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureReport(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_reports"

    architecture_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architectures.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="completed") # 'pending', 'running', 'completed', 'failed'
    
    json_content: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    markdown_content: Mapped[str] = mapped_column(Text, nullable=False, default="")
    
    architecture: Mapped["Module6Architecture"] = relationship("Module6Architecture", backref="reports")
    project: Mapped["Project"] = relationship("Project")

class Module6ArchitectureReviewFinding(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_review_findings"

    review_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architecture_reviews.id", ondelete="CASCADE"), nullable=False, index=True)
    
    rule_id: Mapped[str] = mapped_column(String(100), nullable=True) # Optional for AI-generated findings
    category: Mapped[str] = mapped_column(String(100), nullable=False) # 'security', 'scalability', etc.
    severity: Mapped[str] = mapped_column(String(50), nullable=False) # 'critical', 'high', 'medium', 'low', 'info'
    
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    impact: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation_text: Mapped[str] = mapped_column(Text, nullable=False)
    effort: Mapped[str] = mapped_column(String(50), nullable=False) # 'low', 'medium', 'high'
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="open") # 'open', 'resolved', 'ignored'
    
    review: Mapped["Module6ArchitectureReview"] = relationship("Module6ArchitectureReview", back_populates="findings")

class Module6ArchitectureReviewRecommendation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "module6_architecture_review_recommendations"

    review_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("module6_architecture_reviews.id", ondelete="CASCADE"), nullable=False, index=True)
    
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(50), nullable=False) # 'critical', 'high', 'medium', 'low'
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    estimated_effort: Mapped[str] = mapped_column(String(50), nullable=False)
    
    review: Mapped["Module6ArchitectureReview"] = relationship("Module6ArchitectureReview", back_populates="recommendations")
