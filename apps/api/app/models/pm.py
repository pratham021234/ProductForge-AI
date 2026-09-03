import uuid
from sqlalchemy import Column, String, Text, Integer, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base_class import Base
from app.db.mixins import UUIDMixin, TimestampMixin
from app.modules.mvp.models import MVPPlan

class FeatureCandidate(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_candidates"
    __table_args__ = {'extend_existing': True}

    mvp_plan_id = Column(ForeignKey("mvp_plans.id", ondelete="CASCADE"), index=True, nullable=False)
    
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    business_value = Column(Text, nullable=True)
    user_value = Column(Text, nullable=True)
    implementation_complexity = Column(String(50), nullable=True)
    
    # Priority
    priority = relationship("FeaturePriority", back_populates="feature", uselist=False, cascade="all, delete-orphan")

    mvp_plan = relationship("app.modules.mvp.models.MVPPlan", back_populates="feature_candidates")


class FeaturePriority(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "feature_priorities"
    __table_args__ = {'extend_existing': True}

    feature_id = Column(ForeignKey("feature_candidates.id", ondelete="CASCADE"), index=True, nullable=False)
    
    mvp_scope_category = Column(String(50), nullable=False) # Build Now, Build Later, Do Not Build
    mvp_scope_reasoning = Column(Text, nullable=True)
    
    rice_score = relationship("RICEScore", back_populates="priority", uselist=False, cascade="all, delete-orphan")
    ice_score = relationship("ICEScore", back_populates="priority", uselist=False, cascade="all, delete-orphan")
    moscow_score = relationship("MoSCoWScore", back_populates="priority", uselist=False, cascade="all, delete-orphan")

    feature = relationship("FeatureCandidate", back_populates="priority")


class RICEScore(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "rice_scores"
    __table_args__ = {'extend_existing': True}
    
    priority_id = Column(ForeignKey("feature_priorities.id", ondelete="CASCADE"), index=True, nullable=False)
    
    reach = Column(Float, nullable=False)
    impact = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False) # Percentage e.g. 0.8
    effort = Column(Float, nullable=False)
    total_score = Column(Float, nullable=False)

    priority = relationship("FeaturePriority", back_populates="rice_score")


class ICEScore(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ice_scores"
    __table_args__ = {'extend_existing': True}
    
    priority_id = Column(ForeignKey("feature_priorities.id", ondelete="CASCADE"), index=True, nullable=False)
    
    impact = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    ease = Column(Float, nullable=False)
    total_score = Column(Float, nullable=False)

    priority = relationship("FeaturePriority", back_populates="ice_score")


class MoSCoWScore(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "moscow_scores"
    __table_args__ = {'extend_existing': True}
    
    priority_id = Column(ForeignKey("feature_priorities.id", ondelete="CASCADE"), index=True, nullable=False)
    
    category = Column(String(50), nullable=False) # Must Have, Should Have, Could Have, Won't Have
    reasoning = Column(Text, nullable=True)

    priority = relationship("FeaturePriority", back_populates="moscow_score")


class ProductStrategy(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "product_strategies"
    __table_args__ = {'extend_existing': True}
    
    mvp_plan_id = Column(ForeignKey("mvp_plans.id", ondelete="CASCADE"), index=True, nullable=False)
    
    vision = Column(Text, nullable=False)
    positioning_statement = Column(Text, nullable=False)
    target_audience = Column(Text, nullable=False)
    unique_value_proposition = Column(Text, nullable=False)
    north_star_metric = Column(String(255), nullable=False)
    success_metrics = Column(JSON, nullable=True) # list of strings
    risks = Column(JSON, nullable=True) # list of strings

    mvp_plan = relationship("app.modules.mvp.models.MVPPlan", back_populates="product_strategy")


class Recommendation(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "recommendations"
    __table_args__ = {'extend_existing': True}
    
    mvp_plan_id = Column(ForeignKey("mvp_plans.id", ondelete="CASCADE"), index=True, nullable=False)
    
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    mvp_plan = relationship("app.modules.mvp.models.MVPPlan", back_populates="recommendations")


MVPPlan.feature_candidates = relationship("app.models.pm.FeatureCandidate", back_populates="mvp_plan", cascade="all, delete-orphan")
MVPPlan.product_strategy = relationship("app.models.pm.ProductStrategy", back_populates="mvp_plan", uselist=False, cascade="all, delete-orphan")
MVPPlan.recommendations = relationship("app.models.pm.Recommendation", back_populates="mvp_plan", cascade="all, delete-orphan")
