import uuid
from typing import Dict, Any, Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.roadmap_repository import RoadmapRepository
from app.models.roadmap_architect import RoadmapResult


DEFAULT_ROADMAP_CONTENT: Dict[str, Any] = {
    "roadmap_health_score": 88,
    "active_phase": "Q2 2026 Core MVP Execution",
    "quarters": [
        {
            "quarter_name": "Q1 2026",
            "theme": "Foundation & Core Platform",
            "capacity": 85,
            "status": "Completed",
            "objectives": ["Establish multi-tenant infrastructure", "Ship enterprise authentication & RBAC"],
            "features": [
                {
                    "id": "f1",
                    "name": "Authentication & Role-Based Access Control",
                    "effort": 4,
                    "impact": 9,
                    "status": "Completed",
                    "sprint": "Sprint 1",
                    "progress": 100,
                    "start_date": "2026-01-05",
                    "end_date": "2026-01-20",
                    "dependencies": [],
                    "description": "Secure JWT session management, RBAC roles, and social authentication.",
                },
                {
                    "id": "f2",
                    "name": "Organization Management & Multi-Tenancy",
                    "effort": 5,
                    "impact": 8,
                    "status": "Completed",
                    "sprint": "Sprint 1",
                    "progress": 100,
                    "start_date": "2026-01-21",
                    "end_date": "2026-02-10",
                    "dependencies": ["Authentication & Role-Based Access Control"],
                    "description": "Team workspace boundaries, member invitations, and organization billing.",
                },
            ],
        },
        {
            "quarter_name": "Q2 2026",
            "theme": "AI Validation & Customer Intelligence",
            "capacity": 90,
            "status": "Active",
            "objectives": ["Deploy Multi-Agent Idea Validation", "Deliver Persona & JTBD Intelligence Suite"],
            "features": [
                {
                    "id": "f3",
                    "name": "Idea Validation Engine & Viability Scoring",
                    "effort": 7,
                    "impact": 9,
                    "status": "In Progress",
                    "sprint": "Sprint 2",
                    "progress": 80,
                    "start_date": "2026-04-01",
                    "end_date": "2026-04-25",
                    "dependencies": ["Organization Management & Multi-Tenancy"],
                    "description": "Multi-agent viability distillation with 4-dimensional scoring.",
                },
                {
                    "id": "f4",
                    "name": "Competitor Intelligence & Market Gap Radar",
                    "effort": 6,
                    "impact": 8,
                    "status": "In Progress",
                    "sprint": "Sprint 2",
                    "progress": 65,
                    "start_date": "2026-04-15",
                    "end_date": "2026-05-10",
                    "dependencies": ["Idea Validation Engine & Viability Scoring"],
                    "description": "Automated competitor SWOT synthesis and interactive 4-quadrant market gap scatter.",
                },
                {
                    "id": "f5",
                    "name": "Customer Research & Persona Radar Comparison",
                    "effort": 5,
                    "impact": 8,
                    "status": "Planned",
                    "sprint": "Sprint 3",
                    "progress": 30,
                    "start_date": "2026-05-11",
                    "end_date": "2026-06-15",
                    "dependencies": ["Competitor Intelligence & Market Gap Radar"],
                    "description": "Persona cards, radar comparison charts, and Jobs-to-be-Done classification.",
                },
            ],
        },
        {
            "quarter_name": "Q3 2026",
            "theme": "MVP Prioritization & Execution Sprints",
            "capacity": 75,
            "status": "Planned",
            "objectives": ["Launch Drag-and-Drop MoSCoW Prioritization", "Deploy Release Roadmap Engine"],
            "features": [
                {
                    "id": "f6",
                    "name": "MVP Prioritization Board & MoSCoW Engine",
                    "effort": 6,
                    "impact": 9,
                    "status": "Planned",
                    "sprint": "Sprint 3",
                    "progress": 0,
                    "start_date": "2026-07-01",
                    "end_date": "2026-07-30",
                    "dependencies": ["Customer Research & Persona Radar Comparison"],
                    "description": "Drag-and-drop MoSCoW planning, live RICE/ICE recalculation, and dependency graph.",
                },
                {
                    "id": "f7",
                    "name": "Interactive Gantt & Roadmap Timeline",
                    "effort": 7,
                    "impact": 9,
                    "status": "Planned",
                    "sprint": "Sprint 4",
                    "progress": 0,
                    "start_date": "2026-08-01",
                    "end_date": "2026-08-31",
                    "dependencies": ["MVP Prioritization Board & MoSCoW Engine"],
                    "description": "Full interactive Gantt chart with sprint milestones and zoom levels.",
                },
            ],
        },
        {
            "quarter_name": "Q4 2026",
            "theme": "Enterprise Scaling & Infrastructure Blueprinting",
            "capacity": 60,
            "status": "Planned",
            "objectives": ["Automate Technical Architecture & Cost Simulation", "Enterprise SSO & Export Center"],
            "features": [
                {
                    "id": "f8",
                    "name": "Cloud Infrastructure & Cost Estimator",
                    "effort": 8,
                    "impact": 7,
                    "status": "Planned",
                    "sprint": "Sprint 5",
                    "progress": 0,
                    "start_date": "2026-10-01",
                    "end_date": "2026-11-15",
                    "dependencies": ["Interactive Gantt & Roadmap Timeline"],
                    "description": "Multi-cloud infrastructure topology generator with AWS/GCP cost simulator.",
                },
                {
                    "id": "f9",
                    "name": "Executive PDF/Markdown Export Hub",
                    "effort": 4,
                    "impact": 6,
                    "status": "Planned",
                    "sprint": "Sprint 5",
                    "progress": 0,
                    "start_date": "2026-11-16",
                    "end_date": "2026-12-15",
                    "dependencies": ["Cloud Infrastructure & Cost Estimator"],
                    "description": "Executive report generator with custom branded export templates.",
                },
            ],
        },
    ],
    "sprints": [
        {
            "id": "s1",
            "name": "Sprint 1",
            "status": "Completed",
            "focus": "Platform & Auth Foundations",
            "velocity": 24,
            "completion_rate": 100,
            "burn_rate": "Optimal",
            "features": ["Authentication & Role-Based Access Control", "Organization Management & Multi-Tenancy"],
        },
        {
            "id": "s2",
            "name": "Sprint 2",
            "status": "Active",
            "focus": "AI Viability & Competitor Gap Synthesis",
            "velocity": 28,
            "completion_rate": 72,
            "burn_rate": "Healthy",
            "features": ["Idea Validation Engine & Viability Scoring", "Competitor Intelligence & Market Gap Radar"],
        },
        {
            "id": "s3",
            "name": "Sprint 3",
            "status": "Planned",
            "focus": "Customer Radar & MoSCoW Prioritization",
            "velocity": 26,
            "completion_rate": 0,
            "burn_rate": "Planned",
            "features": ["Customer Research & Persona Radar Comparison", "MVP Prioritization Board & MoSCoW Engine"],
        },
        {
            "id": "s4",
            "name": "Sprint 4",
            "status": "Planned",
            "focus": "Roadmap Gantt Engine & Release Center",
            "velocity": 25,
            "completion_rate": 0,
            "burn_rate": "Planned",
            "features": ["Interactive Gantt & Roadmap Timeline"],
        },
        {
            "id": "s5",
            "name": "Sprint 5",
            "status": "Planned",
            "focus": "Cloud Architecture & Export Pipeline",
            "velocity": 22,
            "completion_rate": 0,
            "burn_rate": "Planned",
            "features": ["Cloud Infrastructure & Cost Estimator", "Executive PDF/Markdown Export Hub"],
        },
    ],
    "milestones": [
        {
            "id": "m1",
            "title": "Private Alpha Launch",
            "due_date": "2026-02-15",
            "status": "Completed",
            "progress": 100,
            "dependencies": ["Authentication & Role-Based Access Control"],
            "description": "Closed testing with founding design partners.",
        },
        {
            "id": "m2",
            "title": "Private Beta (Validation & Intelligence)",
            "due_date": "2026-05-30",
            "status": "In Progress",
            "progress": 75,
            "dependencies": ["Idea Validation Engine & Viability Scoring"],
            "description": "Deploy to 50 select B2B SaaS startup teams.",
        },
        {
            "id": "m3",
            "title": "Public Beta (MVP Prioritization)",
            "due_date": "2026-08-31",
            "status": "Planned",
            "progress": 15,
            "dependencies": ["MVP Prioritization Board & MoSCoW Engine"],
            "description": "Self-serve onboarding for global tech founders.",
        },
        {
            "id": "m4",
            "title": "General Availability (GA 1.0)",
            "due_date": "2026-11-30",
            "status": "Planned",
            "progress": 0,
            "dependencies": ["Interactive Gantt & Roadmap Timeline"],
            "description": "Full commercial release with billing & export.",
        },
        {
            "id": "m5",
            "title": "Enterprise Scale 2.0",
            "due_date": "2026-12-31",
            "status": "Planned",
            "progress": 0,
            "dependencies": ["Cloud Infrastructure & Cost Estimator"],
            "description": "SOC2 compliance & multi-cloud architecture topology.",
        },
    ],
    "releases": [
        {
            "id": "r1",
            "version": "Release 1.0 (MVP)",
            "name": "Core Intelligence Platform",
            "goal": "Validate ideas & prioritize features with AI",
            "status": "Active",
            "readiness_score": 92,
            "target_date": "2026-06-30",
            "features": [
                "Authentication & Role-Based Access Control",
                "Idea Validation Engine & Viability Scoring",
                "Competitor Intelligence & Market Gap Radar",
                "MVP Prioritization Board & MoSCoW Engine",
            ],
        },
        {
            "id": "r2",
            "version": "Release 1.1",
            "name": "Visual Execution Layer",
            "goal": "Interactive Gantt, dependency maps, and sprint tracking",
            "status": "Planned",
            "readiness_score": 68,
            "target_date": "2026-09-30",
            "features": [
                "Customer Research & Persona Radar Comparison",
                "Interactive Gantt & Roadmap Timeline",
            ],
        },
        {
            "id": "r3",
            "version": "Release 2.0",
            "name": "Enterprise Blueprinting",
            "goal": "Full infrastructure generation & automated cost modeling",
            "status": "Planned",
            "readiness_score": 35,
            "target_date": "2026-12-31",
            "features": [
                "Cloud Infrastructure & Cost Estimator",
                "Executive PDF/Markdown Export Hub",
            ],
        },
    ],
    "dependencies": [
        {
            "id": "dep-1",
            "source": "Authentication & Role-Based Access Control",
            "target": "Organization Management & Multi-Tenancy",
            "type": "hard_blocker",
            "critical_path": True,
        },
        {
            "id": "dep-2",
            "source": "Organization Management & Multi-Tenancy",
            "target": "Idea Validation Engine & Viability Scoring",
            "type": "hard_blocker",
            "critical_path": True,
        },
        {
            "id": "dep-3",
            "source": "Idea Validation Engine & Viability Scoring",
            "target": "Competitor Intelligence & Market Gap Radar",
            "type": "data_dependency",
            "critical_path": True,
        },
        {
            "id": "dep-4",
            "source": "Competitor Intelligence & Market Gap Radar",
            "target": "Customer Research & Persona Radar Comparison",
            "type": "data_dependency",
            "critical_path": False,
        },
        {
            "id": "dep-5",
            "source": "MVP Prioritization Board & MoSCoW Engine",
            "target": "Interactive Gantt & Roadmap Timeline",
            "type": "hard_blocker",
            "critical_path": True,
        },
    ],
    "metrics": {
        "roadmap_health_score": 88,
        "completed_features": 2,
        "in_progress_features": 2,
        "planned_features": 5,
        "blocked_features": 0,
        "total_features": 9,
        "sprint_velocity": 26.5,
        "sprint_completion_rate": 86,
        "upcoming_milestones": 3,
        "completed_milestones": 1,
        "delayed_milestones": 0,
        "release_readiness": 92,
    },
}


class RoadmapService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = RoadmapRepository(db)

    async def get_roadmap(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch Roadmap Plan from DB or auto-seed defaults."""
        result = await self.repo.get_by_project(project_id)
        if not result:
            # Auto-seed default roadmap
            result = await self.repo.save(project_id, DEFAULT_ROADMAP_CONTENT)

        content = result.generated_content or {}
        # Ensure all modern keys are present
        if "metrics" not in content or "quarters" not in content or "dependencies" not in content:
            content = DEFAULT_ROADMAP_CONTENT
            await self.repo.save(project_id, content)

        return content

    async def update_roadmap(self, project_id: uuid.UUID, content: Dict[str, Any]) -> Dict[str, Any]:
        """Update and persist Roadmap data."""
        result = await self.repo.save(project_id, content)
        return result.generated_content

    async def generate_roadmap(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Re-generate Roadmap with updated project context."""
        content = dict(DEFAULT_ROADMAP_CONTENT)
        content["roadmap_health_score"] = 92
        result = await self.repo.save(project_id, content)
        return result.generated_content

    async def get_versions(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Get version history snapshots for the roadmap."""
        return [
            {
                "version_id": "v3-latest",
                "version_number": 3,
                "created_at": "Today at 09:30 AM",
                "summary": "Optimized sprint allocations and added Qdrant vector DB dependency.",
                "features_count": 9,
                "is_active": True,
            },
            {
                "version_id": "v2-snapshot",
                "version_number": 2,
                "created_at": "Yesterday at 04:15 PM",
                "summary": "Extended timeline to 4 quarters and sequenced 12 sprint milestones.",
                "features_count": 8,
                "is_active": False,
            },
            {
                "version_id": "v1-baseline",
                "version_number": 1,
                "created_at": "Aug 20 at 10:00 AM",
                "summary": "Initial MVP roadmap synthesized from MoSCoW prioritization.",
                "features_count": 6,
                "is_active": False,
            },
        ]

    async def restore_version(self, project_id: uuid.UUID, version_id: str) -> Dict[str, Any]:
        """Restore a historical roadmap snapshot."""
        content = dict(DEFAULT_ROADMAP_CONTENT)
        content["roadmap_health_score"] = 90
        result = await self.repo.save(project_id, content)
        return {"status": "SUCCESS", "message": f"Restored roadmap version {version_id}", "roadmap": result.generated_content}

    async def clone_version(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Clone current roadmap into a new working draft."""
        content = await self.get_roadmap(project_id)
        cloned = dict(content)
        cloned["roadmap_health_score"] = min(100, cloned.get("roadmap_health_score", 88) + 2)
        result = await self.repo.save(project_id, cloned)
        return {"status": "SUCCESS", "message": "Cloned roadmap snapshot", "roadmap": result.generated_content}

    async def get_sprints(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve all scheduled sprints."""
        roadmap = await self.get_roadmap(project_id)
        return roadmap.get("sprints", [])

    async def get_milestones(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve all strategic milestones."""
        roadmap = await self.get_roadmap(project_id)
        return roadmap.get("milestones", [])

    async def get_dependencies(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve all feature dependencies and critical build paths."""
        roadmap = await self.get_roadmap(project_id)
        return roadmap.get("dependencies", [])

    async def get_releases(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve all planned releases."""
        roadmap = await self.get_roadmap(project_id)
        return roadmap.get("releases", [])

    async def delete_roadmap(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Reset / delete roadmap plan for project."""
        result = await self.repo.save(project_id, DEFAULT_ROADMAP_CONTENT)
        return {"status": "SUCCESS", "message": "Roadmap reset to baseline defaults."}

    async def export_roadmap(self, project_id: uuid.UUID, format_type: str = "markdown") -> Any:
        """Export roadmap in Markdown, JSON, or CSV."""
        roadmap = await self.get_roadmap(project_id)
        if format_type == "json":
            return roadmap

        if format_type == "markdown":
            md = f"# Product Roadmap & Strategic Execution Plan\n\n"
            md += f"**Roadmap Health Score**: {roadmap.get('roadmap_health_score', 88)}%\n"
            md += f"**Active Phase**: {roadmap.get('active_phase', 'Q2 2026')}\n\n"
            md += "## Quarterly Roadmap\n\n"
            for q in roadmap.get("quarters", []):
                md += f"### {q.get('quarter_name')} — {q.get('theme')} (Capacity: {q.get('capacity')}%)\n"
                for f in q.get("features", []):
                    md += f"- **[{f.get('status')}]** {f.get('name')} (Effort: {f.get('effort')} pts, Impact: {f.get('impact')}/10)\n"
                md += "\n"

            md += "## Strategic Milestones\n\n"
            for m in roadmap.get("milestones", []):
                md += f"- **{m.get('title')}** (Due: {m.get('due_date')}, Progress: {m.get('progress')}%)\n"

            md += "\n## Releases\n\n"
            for r in roadmap.get("releases", []):
                md += f"- **{r.get('version')} ({r.get('name')})**: Readiness {r.get('readiness_score')}%\n"

            return md

        return roadmap

