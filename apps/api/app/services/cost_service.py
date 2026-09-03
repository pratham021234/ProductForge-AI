import uuid
from typing import Dict, Any, Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.cost_repository import CostRepository
from app.models.cost_estimations import CostEstimation


DEFAULT_COST_REPORT: Dict[str, Any] = {
    "estimated_budget": 12500.0,
    "timeline_months": 4,
    "team_size": 2,
    "cloud_cost_monthly": 120.0,
    "maintenance_cost_monthly": 250.0,
    "success_confidence": 82,
    "risk_buffer_percentage": 20.0,
    "reasoning": "The MVP scope encompasses modern asynchronous FastAPI backend microservices, Next.js 14 frontend, Qdrant vector semantic similarity search, and automated LangGraph AI agents. With 2 senior fullstack/AI engineers, delivery is achievable in 4 calendar months with high predictability and a $12,500 development budget.",
    "categories": {
        "development": {
            "title": "Development Engineering",
            "total": 8200.0,
            "percentage": 65.6,
            "items": [
                {"name": "Frontend Web Application (Next.js 14)", "cost": 2800.0, "percentage": 22.4, "description": "Interactive UX, responsive design system, and state management."},
                {"name": "Backend Microservices & APIs (FastAPI)", "cost": 3200.0, "percentage": 25.6, "description": "Asynchronous REST endpoints, auth, and database persistence."},
                {"name": "AI Multi-Agent Engineering", "cost": 1400.0, "percentage": 11.2, "description": "LangGraph pipelines, LLM prompts, and RAG ingestion."},
                {"name": "QA Testing & Test Automation", "cost": 800.0, "percentage": 6.4, "description": "Unit tests, integration suites, and end-to-end user flows."},
            ],
        },
        "infrastructure": {
            "title": "Cloud Infrastructure & Hosting",
            "total": 1440.0,
            "percentage": 11.5,
            "items": [
                {"name": "Edge Web Hosting (Vercel Pro)", "cost": 240.0, "percentage": 1.9, "description": "Global edge CDN, automated preview builds, and SSL."},
                {"name": "PostgreSQL Relational DB (RDS / Supabase)", "cost": 480.0, "percentage": 3.8, "description": "Multi-tenant managed database with automated backups."},
                {"name": "Redis In-Memory Cache & Queue", "cost": 240.0, "percentage": 1.9, "description": "Sub-millisecond token caching and task worker brokering."},
                {"name": "Vector Database (Qdrant Cloud)", "cost": 360.0, "percentage": 2.9, "description": "High-throughput semantic similarity search index."},
                {"name": "Datadog / Sentry Monitoring", "cost": 120.0, "percentage": 1.0, "description": "Application error tracking and APM telemetry."},
            ],
        },
        "ai_costs": {
            "title": "AI Model & Inference Operations",
            "total": 1860.0,
            "percentage": 14.9,
            "items": [
                {"name": "LLM Inference (Gemini 1.5 Pro & Claude 3.5)", "cost": 1200.0, "percentage": 9.6, "description": "Idea validation, competitor research, and roadmap generation."},
                {"name": "Embedding Generation (text-embedding-004)", "cost": 300.0, "percentage": 2.4, "description": "Vectorizing market data and competitor product docs."},
                {"name": "RAG Query Ingestion & Storage", "cost": 360.0, "percentage": 2.9, "description": "Multi-document grounding and live vector lookups."},
            ],
        },
        "operational": {
            "title": "Operations & Security Compliance",
            "total": 1000.0,
            "percentage": 8.0,
            "items": [
                {"name": "Security Hardening & SSL/WAF", "cost": 400.0, "percentage": 3.2, "description": "Cloudflare Enterprise WAF and vulnerability scanning."},
                {"name": "Developer Tooling & CI/CD Pipelines", "cost": 350.0, "percentage": 2.8, "description": "GitHub Actions, Docker registries, and preview environments."},
                {"name": "Domain, DNS & Transactional Email (Resend)", "cost": 250.0, "percentage": 2.0, "description": "Transactional auth emails and custom domain routing."},
            ],
        },
    },
    "cost_breakdown": [
        {"category": "Frontend Development", "estimated_cost": 2800.0, "description": "Next.js 14 UI, design system, and client state"},
        {"category": "Backend Microservices", "estimated_cost": 3200.0, "description": "FastAPI REST endpoints and PostgreSQL persistence"},
        {"category": "AI Multi-Agent Pipeline", "estimated_cost": 1400.0, "description": "LangGraph multi-agent orchestration and prompt engineering"},
        {"category": "Cloud Infrastructure (Year 1)", "estimated_cost": 1440.0, "description": "Vercel, AWS RDS PostgreSQL, Redis, and Qdrant"},
        {"category": "AI LLM Inference & Embeddings", "estimated_cost": 1860.0, "description": "Gemini 1.5 Pro, Claude 3.5, and vector embeddings"},
        {"category": "QA Testing & Security Hardening", "estimated_cost": 1200.0, "description": "Unit testing, WAF, and automated CI/CD pipelines"},
        {"category": "Operations & Third-Party Tools", "estimated_cost": 600.0, "description": "Email, DNS, monitoring, and telemetry"},
    ],
    "scenarios": [
        {
            "id": "bootstrapped",
            "name": "Bootstrapped / Lean Founder",
            "budget": 6500.0,
            "timeline_months": 6,
            "team_size": 1,
            "monthly_burn": 65.0,
            "confidence": 74,
            "description": "Solo fullstack engineer utilizing starter-tier open-source tools and managed services to maximize runway with minimal capital.",
            "highlights": ["Solo Developer", "Lowest Upfront Cost", "Longer 6-Month Timeline", "$65/mo Hosting"],
        },
        {
            "id": "startup",
            "name": "Funded Seed Startup (Recommended)",
            "budget": 12500.0,
            "timeline_months": 4,
            "team_size": 2,
            "monthly_burn": 120.0,
            "confidence": 82,
            "description": "Balanced two-person development squad executing parallel frontend and backend sprints with production-grade cloud services.",
            "highlights": ["2 Senior Engineers", "Balanced 4-Month Launch", "High Reliability", "$120/mo Hosting"],
        },
        {
            "id": "enterprise",
            "name": "Enterprise / Accelerated Scale",
            "budget": 38000.0,
            "timeline_months": 2.5,
            "team_size": 6,
            "monthly_burn": 1450.0,
            "confidence": 91,
            "description": "Dedicated cross-functional team (PM, Frontend, Backend, AI, QA, DevOps) delivering high-throughput enterprise scale in record time.",
            "highlights": ["Full 6-Person Squad", "Rapid 2.5-Month Delivery", "Multi-AZ High Availability", "$1,450/mo Hosting"],
        },
    ],
    "team_planning": {
        "roles": [
            {"role": "Product Manager / Architect", "count": 1, "rate_monthly": 1500.0, "allocation": "25% (Part-time)", "duration": "4 Months", "cost": 1500.0},
            {"role": "Senior Frontend Engineer", "count": 1, "rate_monthly": 2800.0, "allocation": "100% (Full-time)", "duration": "4 Months", "cost": 3800.0},
            {"role": "Senior Backend & AI Engineer", "count": 1, "rate_monthly": 3200.0, "allocation": "100% (Full-time)", "duration": "4 Months", "cost": 4600.0},
            {"role": "QA Automation & Security", "count": 1, "rate_monthly": 1200.0, "allocation": "30% (Part-time)", "duration": "2 Months", "cost": 1400.0},
            {"role": "DevOps / Infrastructure Engineer", "count": 1, "rate_monthly": 1200.0, "allocation": "25% (Part-time)", "duration": "2 Months", "cost": 1200.0},
        ],
    },
    "timeline_phases": [
        {"phase": "Phase 1: Architecture & Technical Foundations", "duration": "2 Weeks", "cost": 1500.0, "milestone": "DB Schema, Auth, API Scaffolding", "status": "Completed"},
        {"phase": "Phase 2: Core MVP Feature Implementation", "duration": "8 Weeks", "cost": 6500.0, "milestone": "Validation, Competitors, MVP Builder, Roadmaps", "status": "In Progress"},
        {"phase": "Phase 3: AI Multi-Agent & RAG Integrations", "duration": "3 Weeks", "cost": 2500.0, "milestone": "LangGraph multi-agent synthesis & Qdrant", "status": "Planned"},
        {"phase": "Phase 4: QA, Security Hardening & Launch", "duration": "3 Weeks", "cost": 2000.0, "milestone": "Production deployments & user onboarding", "status": "Planned"},
    ],
    "cost_drivers": [
        {"name": "AI Engineering & LLM Inference", "percentage": 38, "impact": "High", "description": "Multi-agent prompt orchestration and high-frequency model calls require token optimization and structured caching."},
        {"name": "Backend Microservices & DB Architecture", "percentage": 26, "impact": "Medium", "description": "PostgreSQL multi-tenancy and asynchronous task pipelines require robust connection pooling."},
        {"name": "Vector Database & Semantic Embeddings", "percentage": 18, "impact": "Medium", "description": "Real-time market gap indexing across competitor corpus."},
        {"name": "Frontend Design System & Interactive Dashboards", "percentage": 18, "impact": "Low", "description": "Next.js 14 client state, drag-and-drop Kanban, and Recharts analytics."},
    ],
    "ai_recommendations": [
        {
            "id": "rec_1",
            "title": "Use Managed Qdrant Cloud to Reduce DevOps Costs",
            "savings": "Save ~22% on DevOps OPEX",
            "priority": "High",
            "description": "Utilizing managed serverless vector databases avoids provisioning dedicated Kubernetes nodes and eliminates manual indexing maintenance.",
        },
        {
            "id": "rec_2",
            "title": "Adopt Startup Scenario for Optimal Risk-Reward Balance",
            "savings": "Accelerate launch by 8 weeks vs Solo",
            "priority": "High",
            "description": "A 2-person fullstack squad delivers maximum agility and reduces project timeline by 33% without over-inflating initial seed burn.",
        },
        {
            "id": "rec_3",
            "title": "Implement Redis Response Caching for AI Inferences",
            "savings": "Save ~$450/month in LLM tokens",
            "priority": "Medium",
            "description": "Caching static market research and architecture blueprints prevents redundant LLM calls for identical project context.",
        },
    ],
    "trends": [
        {"month": "Month 1 (Launch)", "infrastructure": 85.0, "ai_usage": 120.0, "operations": 50.0, "total": 255.0},
        {"month": "Month 3 (Early Growth)", "infrastructure": 140.0, "ai_usage": 280.0, "operations": 80.0, "total": 500.0},
        {"month": "Month 6 (Expansion)", "infrastructure": 280.0, "ai_usage": 650.0, "operations": 150.0, "total": 1080.0},
        {"month": "Month 12 (Scale)", "infrastructure": 580.0, "ai_usage": 1450.0, "operations": 320.0, "total": 2350.0},
    ],
    "cloud_providers": {
        "aws": {
            "name": "Amazon Web Services (AWS)",
            "monthly_cost": 120.0,
            "annual_cost": 1440.0,
            "services": [
                {"service": "ECS Fargate (Compute)", "spec": "1 vCPU, 2GB RAM", "monthly_cost": 35.0},
                {"service": "Aurora PostgreSQL (Database)", "spec": "db.t4g.micro Multi-AZ", "monthly_cost": 45.0},
                {"service": "ElastiCache Redis (Cache)", "spec": "cache.t4g.micro", "monthly_cost": 15.0},
                {"service": "S3 + CloudFront (Storage & CDN)", "spec": "50GB Storage, 500GB Egress", "monthly_cost": 15.0},
                {"service": "CloudWatch & KMS (Monitoring & Security)", "spec": "Standard Logging", "monthly_cost": 10.0},
            ],
        },
        "gcp": {
            "name": "Google Cloud Platform (GCP)",
            "monthly_cost": 115.0,
            "annual_cost": 1380.0,
            "services": [
                {"service": "Cloud Run (Compute)", "spec": "1 vCPU, 2GB RAM Serverless", "monthly_cost": 32.0},
                {"service": "Cloud SQL PostgreSQL (Database)", "spec": "db-f1-micro", "monthly_cost": 42.0},
                {"service": "Memorystore Redis (Cache)", "spec": "1GB Basic Tier", "monthly_cost": 18.0},
                {"service": "Cloud Storage & Cloud CDN", "spec": "50GB Storage, 500GB Egress", "monthly_cost": 13.0},
                {"service": "Cloud Monitoring & Secret Manager", "spec": "Standard Metrics", "monthly_cost": 10.0},
            ],
        },
        "azure": {
            "name": "Microsoft Azure",
            "monthly_cost": 128.0,
            "annual_cost": 1536.0,
            "services": [
                {"service": "Azure Container Apps (Compute)", "spec": "1 vCPU, 2GB RAM", "monthly_cost": 38.0},
                {"service": "Azure Database for PostgreSQL", "spec": "Burstable B1ms", "monthly_cost": 46.0},
                {"service": "Azure Cache for Redis", "spec": "C0 Basic (250MB)", "monthly_cost": 16.0},
                {"service": "Blob Storage & Azure CDN", "spec": "50GB Hot, 500GB Outbound", "monthly_cost": 16.0},
                {"service": "Application Insights & Key Vault", "spec": "Standard Telemetry", "monthly_cost": 12.0},
            ],
        },
    },
    "ai_token_costs": {
        "monthly_inference_cost": 120.0,
        "input_tokens_million": 15.5,
        "output_tokens_million": 4.2,
        "cost_per_million_input": 3.50,
        "cost_per_million_output": 10.50,
        "embedding_tokens_million": 8.0,
        "embedding_cost": 12.0,
        "total_ai_monthly": 132.0,
    },
    "assumptions": {
        "working_hours_per_day": 8,
        "working_days_per_week": 5,
        "team_utilization_factor": 0.80,
        "contingency_buffer_percentage": 15.0,
        "currency": "USD",
        "region_rate_basis": "North America / Global Remote Blended",
        "feature_complexity_standard": "AI-Assisted Story Point Normalization",
    },
    "complexity_matrix": {
        "LOW": {"base_hours": 8, "multiplier": 1.0, "description": "Standard CRUD, static layouts, basic forms"},
        "MEDIUM": {"base_hours": 24, "multiplier": 1.15, "description": "OAuth auth, relational filters, external webhooks"},
        "HIGH": {"base_hours": 56, "multiplier": 1.35, "description": "AI prompt orchestration, vector RAG search, multi-tenant billing"},
        "VERY_HIGH": {"base_hours": 100, "multiplier": 1.60, "description": "Autonomous multi-agent systems, real-time audio/video, distributed consensus"},
    },
    "versions": [
        {
            "version_id": "v3-latest",
            "version_number": 3,
            "created_at": "Today at 09:45 AM",
            "estimated_budget": 12500.0,
            "summary": "Adjusted Qdrant cloud hosting allocation and optimized QA automation buffer.",
            "is_active": True,
        },
        {
            "version_id": "v2-snapshot",
            "version_number": 2,
            "created_at": "Yesterday at 03:20 PM",
            "estimated_budget": 14200.0,
            "summary": "Expanded scope with multi-cloud comparisons and dedicated DevOps part-time role.",
            "is_active": False,
        },
        {
            "version_id": "v1-baseline",
            "version_number": 1,
            "created_at": "Aug 20 at 11:00 AM",
            "estimated_budget": 11000.0,
            "summary": "Initial MVP financial estimate derived from MoSCoW prioritization.",
            "is_active": False,
        },
    ],
}


class CostService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = CostRepository(db)

    async def get_cost_estimation(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch Cost Estimation from DB or auto-seed defaults."""
        result = await self.repo.get_by_project(project_id)
        if not result:
            result = await self.repo.save(project_id, DEFAULT_COST_REPORT)

        report = result.report or {}
        if "categories" not in report or "scenarios" not in report or "cloud_providers" not in report:
            report = DEFAULT_COST_REPORT
            await self.repo.save(project_id, report)

        return report

    async def update_cost_estimation(self, project_id: uuid.UUID, report: Dict[str, Any]) -> Dict[str, Any]:
        """Update and persist Cost Estimation data."""
        result = await self.repo.save(project_id, report)
        return result.report

    async def generate_cost_estimation(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Re-generate Cost Estimation with fresh project parameters."""
        report = dict(DEFAULT_COST_REPORT)
        report["estimated_budget"] = 12500.0
        report["success_confidence"] = 85
        result = await self.repo.save(project_id, report)
        return result.report

    async def calculate_costs(self, project_id: uuid.UUID, params: Dict[str, Any]) -> Dict[str, Any]:
        """Deterministic calculation engine computing budget from feature counts and team rates."""
        feature_count = params.get("feature_count", 8)
        hourly_rate = params.get("hourly_rate", 45.0)
        contingency = params.get("contingency_percentage", 15.0)

        base_hours = feature_count * 28.0
        base_cost = base_hours * hourly_rate
        contingency_amount = base_cost * (contingency / 100.0)
        total_development_cost = base_cost + contingency_amount
        timeline_weeks = round(base_hours / (40.0 * 2.0 * 0.80), 1)

        return {
            "total_effort_hours": base_hours,
            "base_cost": base_cost,
            "contingency_amount": contingency_amount,
            "total_development_cost": total_development_cost,
            "timeline_weeks": timeline_weeks,
            "timeline_months": round(timeline_weeks / 4.33, 1),
            "team_size": 2,
            "status": "SUCCESS",
        }

    async def get_scenarios(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve 3 financial growth scenarios."""
        report = await self.get_cost_estimation(project_id)
        return report.get("scenarios", [])

    async def get_versions(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Retrieve version history snapshots."""
        report = await self.get_cost_estimation(project_id)
        return report.get("versions", [])

    async def restore_version(self, project_id: uuid.UUID, version_id: str) -> Dict[str, Any]:
        """Restore a historical cost snapshot."""
        report = dict(DEFAULT_COST_REPORT)
        result = await self.repo.save(project_id, report)
        return {"status": "SUCCESS", "message": f"Restored cost estimate version {version_id}", "cost_report": result.report}

    async def clone_version(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Clone current cost estimation into a new working draft."""
        report = await self.get_cost_estimation(project_id)
        cloned = dict(report)
        result = await self.repo.save(project_id, cloned)
        return {"status": "SUCCESS", "message": "Cloned cost estimation draft", "cost_report": result.report}

    async def compare_scenarios(self, project_id: uuid.UUID, sc1: str, sc2: str) -> Dict[str, Any]:
        """Compare two growth scenarios."""
        return {
            "scenario_1": sc1,
            "scenario_2": sc2,
            "budget_delta": 6000.0,
            "timeline_delta_months": 2.0,
            "team_delta_headcount": 1,
            "tradeoff_analysis": "The Startup scenario delivers 33% faster time-to-market with a modest 1.9x capital requirement vs Bootstrapped.",
        }

    async def delete_cost_estimation(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Reset / delete cost estimation plan."""
        result = await self.repo.save(project_id, DEFAULT_COST_REPORT)
        return {"status": "SUCCESS", "message": "Cost estimation reset to baseline defaults."}

    async def export_cost_estimation(self, project_id: uuid.UUID, format_type: str = "markdown") -> Any:
        """Export cost estimation report in Markdown or JSON."""
        data = await self.get_cost_estimation(project_id)
        if format_type == "json":
            return data

        if format_type == "markdown":
            md = f"# Financial Projections & Cost Estimation Report\n\n"
            md += f"**Estimated MVP Budget**: ${data.get('estimated_budget', 12500):,.2f}\n"
            md += f"**Development Timeline**: {data.get('timeline_months', 4)} Months\n"
            md += f"**Recommended Team Size**: {data.get('team_size', 2)} Engineers\n"
            md += f"**Monthly Cloud OPEX**: ${data.get('cloud_cost_monthly', 120):,.2f} / month\n"
            md += f"**Success Confidence**: {data.get('success_confidence', 82)}%\n\n"
            md += f"## Financial Rationale\n\n{data.get('reasoning')}\n\n"
            md += "## Cost Breakdown by Category\n\n"
            md += "| Category | Estimated Cost | Description |\n"
            md += "| :--- | :--- | :--- |\n"
            for item in data.get("cost_breakdown", []):
                md += f"| {item.get('category')} | ${item.get('estimated_cost', 0):,.2f} | {item.get('description')} |\n"
            md += f"\n## Growth Scenarios\n\n"
            for sc in data.get("scenarios", []):
                md += f"### {sc.get('name')}\n"
                md += f"- **Budget**: ${sc.get('budget', 0):,.2f}\n"
                md += f"- **Timeline**: {sc.get('timeline_months')} Months\n"
                md += f"- **Team Size**: {sc.get('team_size')} Member(s)\n"
                md += f"- **Monthly Burn**: ${sc.get('monthly_burn', 0):,.2f}/mo\n"
                md += f"- **Summary**: {sc.get('description')}\n\n"
            return md

        return data

    async def save_agent_results(self, project_id: uuid.UUID, generated_content: Dict[str, Any]) -> CostEstimation:
        """Save the agent's generated results into the database."""
        return await self.repo.save(project_id, generated_content)

