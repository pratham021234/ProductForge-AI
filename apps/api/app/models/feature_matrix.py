import uuid
from typing import List, Optional
from sqlalchemy import String, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin

class FeatureMatrix(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_matrices"
    __table_args__ = {'extend_existing': True}

    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), default="PENDING", nullable=False, index=True)

    project: Mapped["Project"] = relationship("Project", back_populates="feature_matrices")
    features: Mapped[List["app.models.feature_matrix.Feature"]] = relationship("app.models.feature_matrix.Feature", back_populates="matrix", cascade="all, delete-orphan")

class Feature(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "features"
    __table_args__ = {'extend_existing': True}

    matrix_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("feature_matrices.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), default="Core Features", nullable=False)

    matrix: Mapped["FeatureMatrix"] = relationship("FeatureMatrix", back_populates="features")
    competitor_mappings: Mapped[List["CompetitorFeatureMapping"]] = relationship("CompetitorFeatureMapping", back_populates="feature", cascade="all, delete-orphan")
    product_mapping: Mapped[Optional["ProductFeatureMapping"]] = relationship("ProductFeatureMapping", back_populates="feature", uselist=False, cascade="all, delete-orphan")

class CompetitorFeatureMapping(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "competitor_feature_mappings"
    __table_args__ = {'extend_existing': True}

    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("features.id", ondelete="CASCADE"), nullable=False, index=True)
    competitor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("competitors.id", ondelete="CASCADE"), nullable=False, index=True)
    is_supported: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status_text: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    feature: Mapped["app.models.feature_matrix.Feature"] = relationship("app.models.feature_matrix.Feature", back_populates="competitor_mappings")

class ProductFeatureMapping(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "product_feature_mappings"
    __table_args__ = {'extend_existing': True}

    feature_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("features.id", ondelete="CASCADE"), nullable=False, index=True)
    is_supported: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status_text: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    feature: Mapped["app.models.feature_matrix.Feature"] = relationship("app.models.feature_matrix.Feature", back_populates="product_mapping")
