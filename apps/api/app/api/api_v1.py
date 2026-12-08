from fastapi import APIRouter

from app.api.v1 import (
    health,
    auth,
    users,
    organizations,
    memberships,
    invitations,
    projects,
    idea_validation,
    competitors,
    competitor_research,
    feature_matrix,
    market_gaps,
    dashboard,
    research_competitor,
    research_persona,
    research_pm,
    research_roadmap,
    research_architect,
    costs,
    predictions,
    workflows
)
from app.modules.pricing.router import router as pricing_router
from app.modules.swot.router import router as swot_router
from app.modules.positioning.router import router as positioning_router
from app.modules.dashboard.router import router as aggregate_dashboard_router
from app.modules.knowledge_base.router import router as knowledge_router
from app.modules.customer_research.router import router as customer_research_router
from app.modules.jtbd.router import router as jtbd_router
from app.modules.journey_mapping.router import router as journey_mapping_router
from app.modules.research_intelligence.router import router as research_intelligence_router
from app.modules.mvp.router import router as mvp_router
from app.modules.feature_extraction.router import router as feature_extraction_router
from app.modules.prioritization.router import router as prioritization_router
from app.modules.mvp_scope.router import router as mvp_scope_router
from app.modules.release_planning.router import router as release_planning_router
from app.modules.prd.router import router as prd_router
from app.modules.module5_mvp.router import router as module5_mvp_router
from app.modules.module5_feature_extraction.router import router as module5_feature_extraction_router
from app.modules.module5_prioritization.router import router as module5_prioritization_router
from app.modules.module5_mvp_scope.router import router as module5_mvp_scope_router
from app.modules.module5_prd.router import router as module5_prd_router
from app.modules.module5_visualization.router import router as module5_visualization_router
from app.modules.module5_reporting.router import router as module5_reporting_router
from app.modules.module6_architecture.router import router as module6_architecture_router
from app.agents.pm_agent.router import router as pm_agent_router
from app.ml.router import router as ml_router
from app.modules.reports.router import router as reports_router
from app.modules.reports.versions_router import router as versions_router
from app.modules.reports.public_router import router as public_reports_router

app = APIRouter()

# Include routers
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(organizations.router)
app.include_router(memberships.router)
app.include_router(invitations.router)
app.include_router(projects.router)
app.include_router(idea_validation.router)
app.include_router(competitors.router)
app.include_router(competitor_research.router)
app.include_router(feature_matrix.router)
app.include_router(pricing_router)
app.include_router(market_gaps.router)
app.include_router(swot_router)
app.include_router(positioning_router)
app.include_router(dashboard.router)
app.include_router(research_competitor.router, prefix="/research/competitor", tags=["Phase10_Research"])
app.include_router(research_persona.router, prefix="/research/persona", tags=["Phase10_Research"])
app.include_router(research_pm.router, prefix="/research/pm", tags=["Phase10_Research"])
app.include_router(research_roadmap.router, prefix="/research/roadmap", tags=["Phase10_Research"])
app.include_router(research_roadmap.router, prefix="/roadmaps", tags=["Roadmaps"])
app.include_router(research_architect.router, prefix="/research/architect", tags=["Phase10_Research"])
app.include_router(research_architect.router, prefix="/architectures", tags=["Architectures"])
app.include_router(costs.router, prefix="/costs", tags=["Phase10_Costs"])
app.include_router(costs.router, prefix="/cost-estimates", tags=["CostEstimates"])
app.include_router(predictions.router, prefix="/predictions", tags=["Phase10_ML"])
# Temporary backward-compatible aliases for legacy double-prefixed paths
app.include_router(research_competitor.router, prefix="/api/v1/research/competitor", include_in_schema=False)
app.include_router(research_persona.router, prefix="/api/v1/research/persona", include_in_schema=False)
app.include_router(research_pm.router, prefix="/api/v1/research/pm", include_in_schema=False)
app.include_router(research_roadmap.router, prefix="/api/v1/research/roadmap", include_in_schema=False)
app.include_router(research_roadmap.router, prefix="/api/v1/roadmaps", include_in_schema=False)
app.include_router(research_architect.router, prefix="/api/v1/research/architect", include_in_schema=False)
app.include_router(research_architect.router, prefix="/api/v1/architectures", include_in_schema=False)
app.include_router(costs.router, prefix="/api/v1/costs", include_in_schema=False)
app.include_router(costs.router, prefix="/api/v1/cost-estimates", include_in_schema=False)
app.include_router(predictions.router, prefix="/api/v1/predictions", include_in_schema=False)
app.include_router(workflows.router)
app.include_router(aggregate_dashboard_router)
app.include_router(knowledge_router)
app.include_router(customer_research_router)
app.include_router(jtbd_router)
app.include_router(journey_mapping_router)
app.include_router(research_intelligence_router)
app.include_router(mvp_router)
app.include_router(feature_extraction_router)
app.include_router(prioritization_router)
app.include_router(mvp_scope_router)
app.include_router(release_planning_router)
app.include_router(prd_router)
app.include_router(module5_mvp_router)
app.include_router(module5_feature_extraction_router)
app.include_router(module5_prioritization_router)
app.include_router(module5_mvp_scope_router)
app.include_router(module5_prd_router)
app.include_router(module5_visualization_router)
app.include_router(module5_reporting_router)
app.include_router(module6_architecture_router)
app.include_router(pm_agent_router)
app.include_router(ml_router)
app.include_router(reports_router)
app.include_router(versions_router)
app.include_router(public_reports_router)

