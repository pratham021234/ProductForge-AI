import uuid
from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException

from app.modules.module5_feature_extraction.models import Module5ExtractedFeature
from app.modules.module5_prioritization.models import Module5FeaturePriority
from app.modules.module5_visualization.schemas import Module5VisualizationResponse, VisFeature, VisMetrics


# Standard Enterprise Dependency Map Reference
DEPENDENCY_GRAPH: Dict[str, Dict[str, Any]] = {
    "Authentication & Role-Based Access Control": {
        "deps": [],
        "blocks": ["Organization Management & Multi-Tenancy"],
        "category": "Must Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 1",
        "rice": {"reach": 100, "impact": 9, "conf": 0.95, "effort": 3, "score": 285.0},
        "ice": {"impact": 9, "conf": 9, "ease": 8, "score": 648.0},
        "status": "Completed",
        "complexity": "Medium",
        "days": 4,
        "cost": 3200.0,
        "desc": "Secure JWT session management, RBAC roles, and social authentication.",
    },
    "Organization Management & Multi-Tenancy": {
        "deps": ["Authentication & Role-Based Access Control"],
        "blocks": ["Project Workspace & Project Dashboard"],
        "category": "Must Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 1",
        "rice": {"reach": 90, "impact": 8, "conf": 0.9, "effort": 4, "score": 162.0},
        "ice": {"impact": 8, "conf": 9, "ease": 7, "score": 504.0},
        "status": "Completed",
        "complexity": "Medium",
        "days": 5,
        "cost": 4000.0,
        "desc": "Team workspace boundaries, member invitations, and organization billing.",
    },
    "Project Workspace & Project Dashboard": {
        "deps": ["Organization Management & Multi-Tenancy"],
        "blocks": ["Idea Validation Engine & Viability Scoring", "Competitor Intelligence & Market Gap Matrix"],
        "category": "Must Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 2",
        "rice": {"reach": 95, "impact": 9, "conf": 0.9, "effort": 4, "score": 192.3},
        "ice": {"impact": 9, "conf": 8, "ease": 7, "score": 504.0},
        "status": "In Progress",
        "complexity": "Low",
        "days": 4,
        "cost": 3000.0,
        "desc": "Unified command center for project telemetry, health metrics, and workflow tracking.",
    },
    "Idea Validation Engine & Viability Scoring": {
        "deps": ["Project Workspace & Project Dashboard"],
        "blocks": ["Customer Research & Persona Profiling"],
        "category": "Must Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 2",
        "rice": {"reach": 85, "impact": 9, "conf": 0.85, "effort": 5, "score": 130.0},
        "ice": {"impact": 9, "conf": 9, "ease": 6, "score": 486.0},
        "status": "In Progress",
        "complexity": "High",
        "days": 7,
        "cost": 6500.0,
        "desc": "Multi-agent viability distillation with 4-dimensional scoring.",
    },
    "Competitor Intelligence & Market Gap Matrix": {
        "deps": ["Project Workspace & Project Dashboard"],
        "blocks": ["MVP Prioritization Board & MoSCoW Engine"],
        "category": "Should Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 3",
        "rice": {"reach": 80, "impact": 8, "conf": 0.85, "effort": 4, "score": 136.0},
        "ice": {"impact": 8, "conf": 8, "ease": 7, "score": 448.0},
        "status": "Ready",
        "complexity": "Medium",
        "days": 6,
        "cost": 5000.0,
        "desc": "Automated competitor SWOT synthesis and interactive 4-quadrant market gap scatter.",
    },
    "Customer Research & Persona Profiling": {
        "deps": ["Idea Validation Engine & Viability Scoring"],
        "blocks": ["Customer Journey & Friction Mapping", "MVP Prioritization Board & MoSCoW Engine"],
        "category": "Should Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 3",
        "rice": {"reach": 75, "impact": 8, "conf": 0.8, "effort": 4, "score": 120.0},
        "ice": {"impact": 8, "conf": 8, "ease": 7, "score": 448.0},
        "status": "Ready",
        "complexity": "Medium",
        "days": 5,
        "cost": 4200.0,
        "desc": "Persona cards, radar comparison charts, and Jobs-to-be-Done classification.",
    },
    "Customer Journey & Friction Mapping": {
        "deps": ["Customer Research & Persona Profiling"],
        "blocks": ["MVP Prioritization Board & MoSCoW Engine"],
        "category": "Could Have",
        "scope": "BUILD_LATER",
        "sprint": "Sprint 4",
        "rice": {"reach": 60, "impact": 7, "conf": 0.75, "effort": 5, "score": 63.0},
        "ice": {"impact": 7, "conf": 7, "ease": 6, "score": 294.0},
        "status": "Ready",
        "complexity": "Medium",
        "days": 5,
        "cost": 3800.0,
        "desc": "9-stage customer lifecycle journey mapping with friction and opportunity overlays.",
    },
    "MVP Prioritization Board & MoSCoW Engine": {
        "deps": ["Competitor Intelligence & Market Gap Matrix", "Customer Research & Persona Profiling"],
        "blocks": ["Interactive Product Roadmap & Release Planner"],
        "category": "Must Have",
        "scope": "BUILD_NOW",
        "sprint": "Sprint 4",
        "rice": {"reach": 90, "impact": 9, "conf": 0.9, "effort": 4, "score": 182.2},
        "ice": {"impact": 9, "conf": 9, "ease": 8, "score": 648.0},
        "status": "Ready",
        "complexity": "Medium",
        "days": 6,
        "cost": 5000.0,
        "desc": "Drag-and-drop MoSCoW planning, live RICE/ICE recalculation, and dependency graph.",
    },
    "Interactive Product Roadmap & Release Planner": {
        "deps": ["MVP Prioritization Board & MoSCoW Engine"],
        "blocks": ["Architecture Blueprinting & Cost Estimator"],
        "category": "Could Have",
        "scope": "BUILD_LATER",
        "sprint": "Sprint 5",
        "rice": {"reach": 65, "impact": 6, "conf": 0.8, "effort": 5, "score": 62.4},
        "ice": {"impact": 6, "conf": 7, "ease": 6, "score": 252.0},
        "status": "Draft",
        "complexity": "Medium",
        "days": 6,
        "cost": 4500.0,
        "desc": "Sprint-by-sprint release planner with Gantt milestones and capacity tracking.",
    },
    "Architecture Blueprinting & Cost Estimator": {
        "deps": ["Interactive Product Roadmap & Release Planner"],
        "blocks": [],
        "category": "Won't Have",
        "scope": "DO_NOT_BUILD",
        "sprint": "Sprint 6",
        "rice": {"reach": 40, "impact": 5, "conf": 0.7, "effort": 8, "score": 17.5},
        "ice": {"impact": 5, "conf": 6, "ease": 3, "score": 90.0},
        "status": "Draft",
        "complexity": "High",
        "days": 10,
        "cost": 8000.0,
        "desc": "Multi-cloud infrastructure topology generator with AWS/GCP cost simulator.",
    },
}


class Module5VisualizationService:
    async def get_visualization_data(self, db: AsyncSession, project_id: uuid.UUID) -> Module5VisualizationResponse:
        # 1. Fetch raw features
        stmt = select(Module5ExtractedFeature).where(Module5ExtractedFeature.project_id == project_id)
        result = await db.execute(stmt)
        features = list(result.scalars().all())

        # 2. Auto-seed if not existing
        if not features or len(features) == 0:
            for feat_name, meta in DEPENDENCY_GRAPH.items():
                new_feat = Module5ExtractedFeature(
                    project_id=project_id,
                    name=feat_name,
                    description=meta["desc"],
                    problem_solved="Streamline SaaS engineering and product planning.",
                    target_persona="Product Managers & Founding Engineers",
                    category="Core Platform",
                )
                db.add(new_feat)
                await db.flush()

                new_priority = Module5FeaturePriority(
                    project_id=project_id,
                    feature_id=new_feat.id,
                    rice_reach=meta["rice"]["reach"],
                    rice_impact=meta["rice"]["impact"],
                    rice_confidence=meta["rice"]["conf"],
                    rice_effort=meta["rice"]["effort"],
                    rice_score=meta["rice"]["score"],
                    ice_impact=meta["ice"]["impact"],
                    ice_confidence=meta["ice"]["conf"],
                    ice_ease=meta["ice"]["ease"],
                    ice_score=meta["ice"]["score"],
                    moscow_category=meta["category"],
                    priority_rank=int(meta["rice"]["score"]),
                    ai_reasoning=f"High leverage feature with dependencies: {', '.join(meta['deps']) or 'Foundation'}.",
                )
                db.add(new_priority)
            await db.commit()

            # Re-fetch after seeding
            result = await db.execute(stmt)
            features = list(result.scalars().all())

        # 3. Fetch priorities
        stmt_p = select(Module5FeaturePriority).where(Module5FeaturePriority.project_id == project_id)
        result_p = await db.execute(stmt_p)
        priorities = list(result_p.scalars().all())
        p_map = {p.feature_id: p for p in priorities}

        vis_features: List[VisFeature] = []
        must_have = 0
        should_have = 0
        could_have = 0
        wont_have = 0
        total_rice = 0.0

        for feat in features:
            priority = p_map.get(feat.id)
            if not priority:
                continue

            moscow = priority.moscow_category
            if moscow == "Must Have":
                must_have += 1
            elif moscow == "Should Have":
                should_have += 1
            elif moscow == "Could Have":
                could_have += 1
            else:
                wont_have += 1

            total_rice += priority.rice_score
            scope_cat = "BUILD_NOW" if moscow in ["Must Have", "Should Have"] else ("BUILD_LATER" if moscow == "Could Have" else "DO_NOT_BUILD")

            # Look up graph metadata or default
            meta = DEPENDENCY_GRAPH.get(feat.name, {})
            deps = meta.get("deps", [])
            blocks = meta.get("blocks", [])
            status = meta.get("status", "Ready")
            complexity = meta.get("complexity", "Medium")
            est_days = meta.get("days", 5)
            est_cost = meta.get("cost", 3500.0)
            sprint = meta.get("sprint", "Sprint 1")

            vis_features.append(VisFeature(
                id=feat.id,
                name=feat.name,
                description=feat.description,
                priority_score=priority.priority_rank or int(priority.rice_score),
                rice_score=priority.rice_score,
                rice_impact=priority.rice_impact,
                rice_effort=priority.rice_effort,
                rice_confidence=priority.rice_confidence,
                rice_reach=priority.rice_reach,
                ice_impact=priority.ice_impact,
                ice_confidence=priority.ice_confidence,
                ice_ease=priority.ice_ease,
                ice_score=priority.ice_score,
                moscow_category=priority.moscow_category,
                ai_reasoning=priority.ai_reasoning,
                scope_category=scope_cat,
                sprint_assignment=sprint,
                dependencies=deps,
                blocks=blocks,
                status=status,
                complexity=complexity,
                estimated_days=est_days,
                estimated_cost=est_cost,
            ))

        total_count = len(vis_features)
        avg_score = round(total_rice / total_count, 1) if total_count > 0 else 0.0

        metrics = VisMetrics(
            total_features=total_count,
            must_have_count=must_have,
            should_have_count=should_have,
            could_have_count=could_have,
            wont_have_count=wont_have,
            average_priority_score=avg_score,
            estimated_timeline="6-8 Weeks" if must_have <= 6 else "10-12 Weeks",
            estimated_cost=f"${must_have * 6500 + should_have * 4500:,}",
            mvp_readiness_score=88 if must_have >= 3 else 45,
            dependency_risk_score="Low" if wont_have > 0 else "Medium",
        )

        return Module5VisualizationResponse(
            project_id=project_id,
            metrics=metrics,
            features=vis_features,
        )


module5_visualization_service = Module5VisualizationService()
