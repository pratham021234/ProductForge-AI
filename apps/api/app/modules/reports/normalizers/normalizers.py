from typing import Optional, Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

# Import Models
from app.models.idea_validation import IdeaValidation, ValidationReport
from app.models.competitor import CompetitorAnalysis, Competitor, CompetitorFeature, MarketGap
from app.modules.customer_research.models import CustomerResearch, Persona, JTBD, UserJourney
from app.modules.mvp.models import MVPPlan, FeatureGroup, Feature
from app.modules.release_planning.models import ReleasePlan, Release, Milestone, Sprint
from app.modules.module6_architecture.models import Module6Architecture
from app.ml.models import MLPrediction

# Import Schemas
from app.modules.reports.section_schemas import (
    IdeaValidationReportSection,
    CompetitorIntelligenceReportSection,
    CompetitorProfile,
    CustomerResearchReportSection,
    MVPStrategyReportSection,
    ProductRoadmapReportSection,
    TechnicalArchitectureReportSection,
    CostEstimationReportSection,
    StartupPredictionReportSection
)

import uuid

class BaseNormalizer:
    def __init__(self, db: AsyncSession, project_id: Any):
        self.db = db
        if isinstance(project_id, str):
            try:
                self.project_id = uuid.UUID(project_id)
            except Exception:
                self.project_id = project_id
        else:
            self.project_id = project_id


from app.models.project import Project

class ValidationNormalizer(BaseNormalizer):
    async def normalize(self) -> IdeaValidationReportSection:
        stmt = select(IdeaValidation).filter(IdeaValidation.project_id == self.project_id)
        result = await self.db.execute(stmt)
        validation = result.scalars().first()

        if not validation:
            return IdeaValidationReportSection(
                status="unavailable",
                source_module="module_1",
                reason="Idea Validation has not been generated yet."
            )

        stmt_p = select(Project).filter(Project.id == self.project_id)
        res_p = await self.db.execute(stmt_p)
        project = res_p.scalars().first()

        idea_title = getattr(validation, "idea_title", None) or (project.name if project else "Product Idea")
        industry = getattr(validation, "industry", None) or (project.industry if project else "Technology")
        country = getattr(validation, "country", None) or (getattr(project, "country", "US") if project else "US")

        return IdeaValidationReportSection(
            status="available",
            source_module="module_1",
            source_record_id=str(validation.id),
            startup_idea=idea_title,
            industry=industry,
            country=country,
            target_customer=getattr(validation, "customer_segment", "B2B"),
            problem_analysis=getattr(validation, "executive_summary", "Problem statement"),
            validation_score=getattr(validation, "validation_score", 85),
            recommendations=getattr(validation, "suggestions", []) or []
        )


class CompetitorNormalizer(BaseNormalizer):
    async def normalize(self) -> CompetitorIntelligenceReportSection:
        stmt_comp = select(Competitor).filter(Competitor.project_id == self.project_id)
        res_comp = await self.db.execute(stmt_comp)
        competitors_list = res_comp.scalars().all()

        if not competitors_list:
            return CompetitorIntelligenceReportSection(
                status="unavailable",
                source_module="module_2",
                reason="Competitor Intelligence has not been generated yet."
            )

        competitors = []
        for comp in competitors_list:
            competitors.append(CompetitorProfile(
                id=str(comp.id),
                name=comp.name,
                description=comp.description or "",
                strengths=[],
                weaknesses=[],
                features=[],
                positioning=comp.target_market or comp.category or ""
            ))

        stmt_gaps = select(MarketGap).filter(MarketGap.project_id == self.project_id)
        res_gaps = await self.db.execute(stmt_gaps)
        gaps_list = res_gaps.scalars().all()
        market_gaps = [
            {
                "title": gap.gap,
                "description": gap.impact,
                "score": float(gap.opportunity_score) if getattr(gap, "opportunity_score", None) else None
            }
            for gap in gaps_list
        ]

        return CompetitorIntelligenceReportSection(
            status="available",
            source_module="module_2",
            competitors=competitors,
            market_gaps=market_gaps
        )


class CustomerResearchNormalizer(BaseNormalizer):
    async def normalize(self) -> CustomerResearchReportSection:
        stmt = select(CustomerResearch).options(
            selectinload(CustomerResearch.personas),
            selectinload(CustomerResearch.jtbd),
            selectinload(CustomerResearch.user_journeys)
        ).filter(CustomerResearch.project_id == self.project_id)

        result = await self.db.execute(stmt)
        research = result.scalars().first()

        if not research:
            return CustomerResearchReportSection(
                status="unavailable",
                source_module="module_3",
                reason="Customer Research has not been generated yet."
            )

        personas = []
        for p in research.personas:
            personas.append({
                "name": p.name,
                "role": p.role,
                "goals": p.goals or [],
                "pain_points": p.pain_points or []
            })

        user_journeys = []
        for j in research.user_journeys:
            user_journeys.append({
                "stage": j.stage,
                "customer_actions": j.customer_actions or [],
                "pain_points": j.pain_points or []
            })

        return CustomerResearchReportSection(
            status="available",
            source_module="module_3",
            source_record_id=str(research.id),
            personas=personas,
            user_journeys=user_journeys,
            research_insights=[research.summary] if research.summary else []
        )


class MVPNormalizer(BaseNormalizer):
    async def normalize(self) -> MVPStrategyReportSection:
        stmt = select(MVPPlan).options(
            selectinload(MVPPlan.feature_groups).selectinload(FeatureGroup.features)
        ).filter(MVPPlan.project_id == self.project_id)

        result = await self.db.execute(stmt)
        mvp = result.scalars().first()

        if not mvp:
            return MVPStrategyReportSection(
                status="unavailable",
                source_module="module_4",
                reason="MVP Strategy has not been generated yet."
            )

        prioritized = []
        for group in mvp.feature_groups:
            for feature in group.features:
                prioritized.append({
                    "title": feature.title,
                    "description": feature.description,
                    "priority": feature.priority,
                    "effort": feature.estimated_effort
                })

        return MVPStrategyReportSection(
            status="available",
            source_module="module_4",
            source_record_id=str(mvp.id),
            prioritized_features=prioritized,
            mvp_recommendations=mvp.description
        )


class RoadmapNormalizer(BaseNormalizer):
    async def normalize(self) -> ProductRoadmapReportSection:
        try:
            stmt = select(ReleasePlan).filter(ReleasePlan.project_id == self.project_id)
            result = await self.db.execute(stmt)
            plan = result.scalars().first()
        except Exception:
            plan = None

        if not plan:
            return ProductRoadmapReportSection(
                status="unavailable",
                source_module="module_5",
                reason="Product Roadmap has not been generated yet."
            )

        return ProductRoadmapReportSection(
            status="available",
            source_module="module_5",
            source_record_id=str(plan.id),
            phases=[] # Expanded if eager loading releases/sprints
        )


class ArchitectureNormalizer(BaseNormalizer):
    async def normalize(self) -> TechnicalArchitectureReportSection:
        try:
            stmt = select(Module6Architecture).filter(Module6Architecture.project_id == self.project_id)
            result = await self.db.execute(stmt)
            arch = result.scalars().first()
        except Exception:
            arch = None

        if not arch:
            return TechnicalArchitectureReportSection(
                status="unavailable",
                source_module="module_6",
                reason="Technical Architecture has not been generated yet."
            )

        return TechnicalArchitectureReportSection(
            status="available",
            source_module="module_6",
            source_record_id=str(arch.id),
            recommended_stack=getattr(arch, 'frontend_stack', None) or {}
        )


class CostNormalizer(BaseNormalizer):
    async def normalize(self) -> CostEstimationReportSection:
        # Module 7 is explicitly missing from the codebase. Handled gracefully.
        return CostEstimationReportSection(
            status="unavailable",
            source_module="module_7",
            reason="Cost Estimation module is not implemented."
        )


class PredictionNormalizer(BaseNormalizer):
    async def normalize(self) -> StartupPredictionReportSection:
        try:
            stmt = select(MLPrediction).filter(MLPrediction.project_id == self.project_id).order_by(MLPrediction.created_at.desc())
            result = await self.db.execute(stmt)
            pred = result.scalars().first()
        except Exception:
            pred = None

        if not pred:
            return StartupPredictionReportSection(
                status="unavailable",
                source_module="module_8",
                reason="Startup Success Prediction has not been generated yet."
            )

        return StartupPredictionReportSection(
            status="available",
            source_module="module_8",
            source_record_id=str(pred.id),
            model=getattr(pred, 'model_name', 'xgb'),
            success_probability=getattr(pred, 'success_probability', None),
            confidence=getattr(pred, 'confidence_score', None),
            explanation=getattr(pred, 'explanation', None)
        )
