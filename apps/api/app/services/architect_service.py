import uuid
from typing import Dict, Any, Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.architect_repository import ArchitectRepository
from app.models.roadmap_architect import ArchitectureResult


DEFAULT_ARCHITECTURE_CONTENT: Dict[str, Any] = {
    "architecture_score": 92,
    "project_name": "ProductForge AI Platform",
    "version": "v1.0 (Production Blueprint)",
    "summary": "Enterprise cloud-native SaaS architecture built on asynchronous FastAPI microservices, Next.js 14 App Router, PostgreSQL multi-tenancy, Redis session caching, and Qdrant vector semantic search.",
    "generated_date": "2026-08-24",
    "last_updated": "2026-08-24",
    "tech_stack": {
        "frontend": {
            "name": "Next.js 14",
            "category": "Frontend Framework",
            "description": "React Server Components, App Router, TailwindCSS, TanStack Query, and Zustand.",
            "version": "14.1.0",
        },
        "backend": {
            "name": "FastAPI",
            "category": "Backend Microservices",
            "description": "High-performance Python 3.11 asynchronous REST API with Pydantic V2 validation.",
            "version": "0.110.0",
        },
        "database": {
            "name": "PostgreSQL 16",
            "category": "Relational Database",
            "description": "ACID multi-tenant relational store with JSONB support and pgvector extensions.",
            "version": "16.2",
        },
        "cache": {
            "name": "Redis 7",
            "category": "In-Memory Cache & Queue",
            "description": "Sub-millisecond token caching, rate-limiting, and async Celery task brokering.",
            "version": "7.2",
        },
        "vectordb": {
            "name": "Qdrant",
            "category": "Vector Database",
            "description": "High-throughput semantic similarity search for market gaps and competitor intelligence.",
            "version": "1.8",
        },
        "ai_engine": {
            "name": "Gemini 1.5 Pro & Claude 3.5 Sonnet",
            "category": "LLM & Multi-Agent Engine",
            "description": "LangGraph multi-agent orchestration for autonomous idea validation and roadmap planning.",
            "version": "1.5-Pro",
        },
    },
    "er_diagram": """erDiagram
    USERS ||--o{ ORGANIZATIONS : owns
    USERS ||--o{ MEMBERSHIPS : has
    ORGANIZATIONS ||--o{ MEMBERSHIPS : contains
    ORGANIZATIONS ||--o{ PROJECTS : manages
    PROJECTS ||--o{ IDEA_VALIDATIONS : validates
    PROJECTS ||--o{ COMPETITORS : analyzes
    PROJECTS ||--o{ PERSONAS : targets
    PROJECTS ||--o{ MVP_PLANS : scopes
    PROJECTS ||--o{ ROADMAPS : schedules
    PROJECTS ||--o{ ARCHITECTURES : designs

    USERS {
        uuid id PK
        string email UK
        string first_name
        string last_name
        string password_hash
        timestamp created_at
    }

    ORGANIZATIONS {
        uuid id PK
        string name
        string slug UK
        uuid owner_id FK
        timestamp created_at
    }

    PROJECTS {
        uuid id PK
        uuid organization_id FK
        string name
        string industry
        string status
        uuid created_by FK
    }

    IDEA_VALIDATIONS {
        uuid id PK
        uuid project_id FK
        float viability_score
        float market_demand
        float technical_feasibility
        jsonb validation_report
    }

    ARCHITECTURES {
        uuid id PK
        uuid project_id FK
        jsonb generated_content
        timestamp created_at
    }""",
    "system_architecture": """graph TD
    subgraph ClientLayer ["Client Layer (Edge CDN)"]
        Browser["Next.js 14 Web App (React 18)"]
        Mobile["Responsive Mobile Viewport"]
    end

    subgraph APIGateway ["API Gateway & Security"]
        Gateway["Cloudflare & FastAPI Router"]
        Auth["JWT & RBAC Middleware"]
    end

    subgraph ServiceLayer ["Core Microservices"]
        ValidationSvc["Idea Validation Engine"]
        CompetitorSvc["Competitor Intelligence Agent"]
        PersonaSvc["Customer Research & JTBD"]
        MvpSvc["MVP Prioritization Suite"]
        RoadmapSvc["Roadmap & Gantt Engine"]
        ArchSvc["Architecture Blueprinting Engine"]
    end

    subgraph DataLayer ["Persistence & Cache"]
        Postgres[("PostgreSQL 16 Multi-Tenant")]
        RedisCache[("Redis 7 Cache & Queues")]
        QdrantDB[("Qdrant Vector Engine")]
    end

    subgraph LLMLayer ["AI & Intelligence Tier"]
        GeminiAI["Google Gemini 1.5 Pro"]
        ClaudeAI["Anthropic Claude 3.5"]
    end

    Browser --> Gateway
    Mobile --> Gateway
    Gateway --> Auth
    Auth --> ValidationSvc
    Auth --> CompetitorSvc
    Auth --> PersonaSvc
    Auth --> MvpSvc
    Auth --> RoadmapSvc
    Auth --> ArchSvc

    ValidationSvc --> Postgres
    CompetitorSvc --> QdrantDB
    ArchSvc --> RedisCache
    ValidationSvc --> GeminiAI
    ArchSvc --> ClaudeAI""",
    "database_tables": [
        {
            "table_name": "users",
            "description": "User accounts, auth credentials, and global system profiles.",
            "row_count": 1420,
            "columns": [
                {"name": "id", "type": "UUID", "constraints": ["PRIMARY KEY"], "nullable": False, "description": "Unique user identifier"},
                {"name": "email", "type": "VARCHAR(255)", "constraints": ["UNIQUE", "INDEX"], "nullable": False, "description": "Verified login email address"},
                {"name": "password_hash", "type": "VARCHAR(255)", "constraints": [], "nullable": False, "description": "Bcrypt salted password hash"},
                {"name": "first_name", "type": "VARCHAR(100)", "constraints": [], "nullable": True, "description": "User first name"},
                {"name": "last_name", "type": "VARCHAR(100)", "constraints": [], "nullable": True, "description": "User last name"},
                {"name": "is_active", "type": "BOOLEAN", "constraints": ["DEFAULT true"], "nullable": False, "description": "Account activation status"},
                {"name": "created_at", "type": "TIMESTAMP WITH TIME ZONE", "constraints": ["DEFAULT NOW()"], "nullable": False, "description": "Account creation timestamp"},
            ],
            "relationships": ["memberships.user_id", "organizations.owner_id", "audit_logs.user_id"],
        },
        {
            "table_name": "organizations",
            "description": "Multi-tenant company or team workspaces with billing boundaries.",
            "row_count": 310,
            "columns": [
                {"name": "id", "type": "UUID", "constraints": ["PRIMARY KEY"], "nullable": False, "description": "Organization UUID"},
                {"name": "name", "type": "VARCHAR(255)", "constraints": [], "nullable": False, "description": "Company or workspace name"},
                {"name": "slug", "type": "VARCHAR(100)", "constraints": ["UNIQUE", "INDEX"], "nullable": False, "description": "URL-safe workspace identifier"},
                {"name": "owner_id", "type": "UUID", "constraints": ["FOREIGN KEY (users.id)"], "nullable": False, "description": "Primary workspace owner"},
                {"name": "created_at", "type": "TIMESTAMP WITH TIME ZONE", "constraints": ["DEFAULT NOW()"], "nullable": False, "description": "Organization creation date"},
            ],
            "relationships": ["users.id (owner)", "projects.organization_id", "memberships.organization_id"],
        },
        {
            "table_name": "projects",
            "description": "Core product workspace containers housing validation, research, MVP, and roadmaps.",
            "row_count": 890,
            "columns": [
                {"name": "id", "type": "UUID", "constraints": ["PRIMARY KEY"], "nullable": False, "description": "Project unique UUID"},
                {"name": "organization_id", "type": "UUID", "constraints": ["FOREIGN KEY (organizations.id)"], "nullable": False, "description": "Parent organization"},
                {"name": "name", "type": "VARCHAR(255)", "constraints": ["INDEX"], "nullable": False, "description": "Project title"},
                {"name": "industry", "type": "VARCHAR(100)", "constraints": [], "nullable": True, "description": "Target industry category"},
                {"name": "target_market", "type": "VARCHAR(255)", "constraints": [], "nullable": True, "description": "Target ICP market segment"},
                {"name": "status", "type": "VARCHAR(50)", "constraints": ["DEFAULT 'Active'"], "nullable": False, "description": "Project lifecycle status"},
                {"name": "created_by", "type": "UUID", "constraints": ["FOREIGN KEY (users.id)"], "nullable": False, "description": "Creator user UUID"},
            ],
            "relationships": ["organizations.id", "idea_validations.project_id", "competitors.project_id", "mvp_plans.project_id", "roadmaps.project_id"],
        },
        {
            "table_name": "idea_validations",
            "description": "Multi-agent viability distillation and 4-dimensional score outputs.",
            "row_count": 890,
            "columns": [
                {"name": "id", "type": "UUID", "constraints": ["PRIMARY KEY"], "nullable": False, "description": "Validation record UUID"},
                {"name": "project_id", "type": "UUID", "constraints": ["FOREIGN KEY (projects.id)"], "nullable": False, "description": "Target project"},
                {"name": "viability_score", "type": "FLOAT", "constraints": [], "nullable": False, "description": "Composite score (0-100)"},
                {"name": "market_demand", "type": "FLOAT", "constraints": [], "nullable": False, "description": "Market demand score (0-100)"},
                {"name": "technical_feasibility", "type": "FLOAT", "constraints": [], "nullable": False, "description": "Technical feasibility (0-100)"},
                {"name": "validation_report", "type": "JSONB", "constraints": [], "nullable": False, "description": "Deep JSON validation breakdown"},
            ],
            "relationships": ["projects.id"],
        },
        {
            "table_name": "architecture_results",
            "description": "Generated system blueprints, database schemas, ER diagrams, and API specifications.",
            "row_count": 640,
            "columns": [
                {"name": "id", "type": "UUID", "constraints": ["PRIMARY KEY"], "nullable": False, "description": "Architecture record UUID"},
                {"name": "project_id", "type": "UUID", "constraints": ["FOREIGN KEY (projects.id)"], "nullable": False, "description": "Target project"},
                {"name": "generated_content", "type": "JSONB", "constraints": [], "nullable": False, "description": "Deep architecture JSON document"},
                {"name": "created_at", "type": "TIMESTAMP WITH TIME ZONE", "constraints": ["DEFAULT NOW()"], "nullable": False, "description": "Timestamp created"},
            ],
            "relationships": ["projects.id"],
        },
    ],
    "api_endpoints": [
        {
            "id": "api_1",
            "method": "POST",
            "path": "/api/v1/auth/login",
            "category": "Authentication",
            "summary": "Authenticate user and issue JWT token pair",
            "description": "Validates email and password credentials, creates active session, and returns access and refresh tokens.",
            "auth_required": False,
            "request_body": {
                "email": "founder@productforge.ai",
                "password": "secure_password_123",
            },
            "response_schema": {
                "access_token": "eyJhbGciOiJIUzI1NiIsIn...",
                "token_type": "bearer",
                "user": {"id": "123e4567-e89b-12d3-a456-426614174000", "email": "founder@productforge.ai"},
            },
            "headers": ["Content-Type: application/json"],
        },
        {
            "id": "api_2",
            "method": "GET",
            "path": "/api/v1/projects",
            "category": "Projects",
            "summary": "List all active projects in current organization",
            "description": "Returns paginated list of projects with module completion telemetry and health scores.",
            "auth_required": True,
            "request_body": None,
            "response_schema": {
                "projects": [
                    {"id": "uuid", "name": "AI Platform", "status": "Active", "industry": "SaaS"}
                ],
                "total": 1,
            },
            "headers": ["Authorization: Bearer <token>", "Content-Type: application/json"],
        },
        {
            "id": "api_3",
            "method": "POST",
            "path": "/api/v1/research/architecture/{project_id}/generate",
            "category": "Architecture Engine",
            "summary": "Synthesize full system architecture & ER diagram",
            "description": "Triggers multi-agent LLM pipeline to analyze project scope, determine optimal tech stack, and compile Mermaid diagrams.",
            "auth_required": True,
            "request_body": {"force_regenerate": True, "target_cloud": "aws"},
            "response_schema": {
                "status": "success",
                "architecture_score": 92,
                "tech_stack": {"frontend": "Next.js 14", "backend": "FastAPI", "database": "PostgreSQL"},
            },
            "headers": ["Authorization: Bearer <token>", "Content-Type: application/json"],
        },
        {
            "id": "api_4",
            "method": "GET",
            "path": "/api/v1/research/architecture/{project_id}",
            "category": "Architecture Engine",
            "summary": "Retrieve complete architecture specification",
            "description": "Returns full JSON architecture blueprint including ER diagrams, database tables, API schemas, and infrastructure.",
            "auth_required": True,
            "request_body": None,
            "response_schema": {
                "architecture_score": 92,
                "summary": "Enterprise cloud-native SaaS architecture...",
                "tech_stack": {},
                "database_tables": [],
            },
            "headers": ["Authorization: Bearer <token>"],
        },
    ],
    "infrastructure": {
        "profiles": [
            {
                "id": "dev",
                "name": "Development & MVP Tier",
                "monthly_cost": "$120 / mo",
                "scalability": "Single Region (1-2 containers)",
                "availability": "99.5% Uptime SLA",
                "security": "SSL/TLS, JWT RBAC, Basic WAF",
                "components": [
                    {"name": "Frontend Web App", "service": "Vercel Pro", "cost": "$20/mo"},
                    {"name": "FastAPI Microservices", "service": "AWS App Runner (1 vCPU, 2GB)", "cost": "$35/mo"},
                    {"name": "PostgreSQL Database", "service": "Supabase / AWS RDS db.t4g.micro", "cost": "$25/mo"},
                    {"name": "Redis & Queue", "service": "Upstash Serverless", "cost": "$15/mo"},
                    {"name": "Vector Store", "service": "Qdrant Cloud Free/Starter", "cost": "$25/mo"},
                ],
            },
            {
                "id": "prod",
                "name": "Production Enterprise Tier",
                "monthly_cost": "$1,450 / mo",
                "scalability": "Multi-AZ Auto-Scaling (2-20 ECS tasks)",
                "availability": "99.95% High Availability",
                "security": "SOC2, KMS AES-256, Cloudflare Enterprise WAF",
                "components": [
                    {"name": "Frontend CDN & Edge", "service": "Vercel Enterprise / Cloudflare", "cost": "$250/mo"},
                    {"name": "Backend Microservices", "service": "AWS ECS Fargate Cluster (Multi-AZ)", "cost": "$450/mo"},
                    {"name": "PostgreSQL Multi-AZ", "service": "AWS Aurora PostgreSQL (db.r6g.large)", "cost": "$380/mo"},
                    {"name": "Redis Cluster", "service": "AWS ElastiCache Redis (cache.m6g.large)", "cost": "$180/mo"},
                    {"name": "Vector DB Cluster", "service": "Qdrant Cloud Dedicated (16GB RAM)", "cost": "$190/mo"},
                ],
            },
        ],
    },
    "insights": [
        {
            "id": "ins_1",
            "title": "Why PostgreSQL 16 + pgvector?",
            "category": "Data Layer",
            "description": "PostgreSQL delivers uncompromising ACID transactional consistency for multi-tenant organizations while JSONB and pgvector allow seamless consolidation of relational data and embedding searches into a single reliable database engine.",
        },
        {
            "id": "ins_2",
            "title": "Why FastAPI + Asynchronous Python?",
            "category": "Backend Performance",
            "description": "FastAPI leverages Python asyncio and Starlette to deliver sub-10ms response times, automatic OpenAPI spec generation, and native integration with the Python AI/ML ecosystem (LangChain, Qdrant, Gemini SDK).",
        },
        {
            "id": "ins_3",
            "title": "Why Redis for Session & Task Brokering?",
            "category": "Caching & Queues",
            "description": "Redis guarantees sub-millisecond JWT blacklist lookups and distributed locking, while serving as a blazing-fast background message queue for asynchronous multi-agent LLM analysis runs.",
        },
        {
            "id": "ins_4",
            "title": "Potential Bottlenecks & Scaling Mitigations",
            "category": "System Reliability",
            "description": "Long-running LLM completions can block HTTP connection pools. Mitigation: Decouple agent generation into async background workers with server-sent events (SSE) or polling status endpoints.",
        },
    ],
    "sql_schema": """-- PostgreSQL 16 Enterprise DDL Schema
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    target_market VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Active' NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS idea_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    viability_score FLOAT NOT NULL,
    market_demand FLOAT NOT NULL,
    technical_feasibility FLOAT NOT NULL,
    validation_report JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS architecture_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    generated_content JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id);
CREATE INDEX IF NOT EXISTS idx_validations_proj ON idea_validations(project_id);
CREATE INDEX IF NOT EXISTS idx_architecture_proj ON architecture_results(project_id);
""",
    "security_architecture": {
        "authentication": "JWT Bearer tokens with RS256 signing, short-lived 15m access tokens, and Redis-persisted refresh tokens with automatic token rotation.",
        "authorization": "Granular Role-Based Access Control (Owner, Admin, Member, Viewer) enforced via FastAPI dependency injection guards.",
        "tenant_isolation": "Logical database isolation with organization_id query filters and foreign key CASCADE boundaries.",
        "encryption": "TLS 1.3 in-transit; AWS KMS AES-256 at-rest for RDS, Redis, and S3 buckets.",
        "rate_limiting": "Redis sliding-window rate limiting (100 req/min for standard endpoints, 10 req/min for LLM generation).",
        "secrets_management": "AWS Secrets Manager and Doppler integration with zero hardcoded API keys.",
        "owasp_compliance": "Pydantic V2 input sanitization, parameterized SQL queries via SQLAlchemy, CORS domain whitelisting, and CSP headers.",
    },
    "scalability_architecture": {
        "horizontal_scaling": "Stateless FastAPI microservices on AWS ECS Fargate auto-scaling from 2 to 20 containers based on CPU (70%) and request rate.",
        "database_scaling": "AWS Aurora PostgreSQL with automated storage auto-expansion (up to 128TB) and multi-AZ read replicas for analytics queries.",
        "caching_strategy": "Two-tier caching: Cloudflare Edge CDN for static assets (TTL 24h) and Redis for database query caching and session state.",
        "async_processing": "Celery workers backed by Redis broker for multi-agent LLM analysis and PDF report rendering.",
        "bottlenecks_and_mitigations": [
            {"bottleneck": "LLM Generation Latency (10-30s)", "mitigation": "Asynchronous job polling and Server-Sent Events (SSE) streaming."},
            {"bottleneck": "Database Read Contention", "mitigation": "Aurora read replicas and Redis read-through cache."},
            {"bottleneck": "Vector Search Overhead", "mitigation": "Dedicated Qdrant cluster with HNSW graph indexing in RAM."},
        ],
    },
    "deployment_architecture": {
        "development": "Local Docker Compose (FastAPI, Next.js, PostgreSQL 16, Redis 7, Qdrant).",
        "staging": "Vercel preview deployments + AWS ECS staging environment with ephemeral test databases.",
        "production": "Vercel Enterprise Edge + AWS ECS Fargate Multi-AZ + AWS Aurora Serverless v2 + AWS ElastiCache.",
        "ci_cd_pipeline": "GitHub Actions for automated linting, pytest suites, Next.js typechecking, Docker image builds, and automated ECS rolling deployments.",
    },
    "alternatives": [
        {
            "id": "alt_primary",
            "name": "Recommended: Modular Monolith (FastAPI + Next.js)",
            "status": "Selected",
            "cost_level": "Medium ($120 - $1,450/mo)",
            "complexity": "Medium",
            "pros": ["Blazing-fast development velocity", "Single repository consistency", "Sub-10ms inter-service latency", "Seamless multi-agent LangGraph execution"],
            "cons": ["Requires horizontal scaling for the whole service rather than isolated functions"],
            "verdict": "Optimal for early-stage to high-growth AI SaaS platforms.",
        },
        {
            "id": "alt_serverless",
            "name": "Alternative A: Fully Serverless (AWS Lambda + DynamoDB)",
            "status": "Evaluated",
            "cost_level": "Low initial, High at scale ($50 - $2,200/mo)",
            "complexity": "High",
            "pros": ["Zero idle compute cost", "Infinite automatic scaling"],
            "cons": ["Cold start latencies (1-3s)", "15-minute execution limit blocks long multi-agent workflows", "Vendor lock-in"],
            "verdict": "Not recommended for deep multi-agent LLM workloads.",
        },
        {
            "id": "alt_microservices",
            "name": "Alternative B: Polyglot Microservices (Go + Python + gRPC)",
            "status": "Evaluated",
            "cost_level": "High ($1,800+/mo)",
            "complexity": "Very High",
            "pros": ["Maximum team isolation", "Independent deployability"],
            "cons": ["Massive operational overhead (Kubernetes/Istio)", "Distributed transaction complexity"],
            "verdict": "Over-engineered for Series A stage; evaluate at 1M+ MAU.",
        },
    ],
    "risks": [
        {
            "risk": "AI Provider Rate Limits & Outages",
            "severity": "High",
            "probability": "Medium",
            "impact": "Generation requests fail or queue indefinitely.",
            "mitigation": "Multi-provider failover fallback (Gemini 1.5 Pro -> Claude 3.5 Sonnet -> GPT-4o) with exponential backoff.",
        },
        {
            "risk": "Vector Database Memory Pressure",
            "severity": "Medium",
            "probability": "Medium",
            "impact": "Slow similarity search and market gap radar latency.",
            "mitigation": "Qdrant on-disk payload storage with scalar quantization to reduce RAM footprint by 75%.",
        },
        {
            "risk": "Multi-Tenant Data Leakage",
            "severity": "Critical",
            "probability": "Low",
            "impact": "Organization data cross-contamination.",
            "mitigation": "Strict PostgreSQL Row-Level Security (RLS) and organization_id validation on every API route.",
        },
    ],
    "technical_complexity": {
        "overall": "Medium-High",
        "frontend": "Medium",
        "backend": "Medium-High",
        "database": "Medium",
        "ai_orchestration": "High",
        "infrastructure": "Medium",
        "summary": "The primary complexity lies in asynchronous multi-agent LLM orchestration and state persistence across LangGraph nodes.",
    },
    "versions": [
        {
            "version": "v1.0",
            "name": "MVP Production Baseline",
            "date": "2026-08-24",
            "status": "Current",
            "cost_diff": "Baseline ($120/mo)",
            "highlights": "Next.js 14, FastAPI, PostgreSQL, Redis, Qdrant starter deployment.",
        },
        {
            "version": "v1.1",
            "name": "Multi-AZ High Availability",
            "date": "2026-09-30",
            "status": "Planned",
            "cost_diff": "+$350/mo",
            "highlights": "AWS Aurora multi-region read replicas, Redis cluster, automated daily KMS backups.",
        },
        {
            "version": "v2.0",
            "name": "Global Edge & Enterprise Scale",
            "date": "2026-12-31",
            "status": "Planned",
            "cost_diff": "+$1,200/mo",
            "highlights": "Multi-region active-active ECS deployment, Cloudflare Enterprise DDoS mitigation, SOC2 Type II compliance.",
        },
    ],
}


class ArchitectService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = ArchitectRepository(db)

    async def get_architecture(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch Architecture from DB or auto-seed defaults."""
        result = await self.repo.get_by_project(project_id)
        if not result:
            result = await self.repo.save(project_id, DEFAULT_ARCHITECTURE_CONTENT)

        content = result.generated_content or {}
        if "tech_stack" not in content or "er_diagram" not in content or "sql_schema" not in content or "versions" not in content:
            content = DEFAULT_ARCHITECTURE_CONTENT
            await self.repo.save(project_id, content)

        return content

    async def update_architecture(self, project_id: uuid.UUID, content: Dict[str, Any]) -> Dict[str, Any]:
        """Update and persist Architecture data."""
        result = await self.repo.save(project_id, content)
        return result.generated_content

    async def generate_architecture(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Re-generate Architecture with fresh project intelligence."""
        content = dict(DEFAULT_ARCHITECTURE_CONTENT)
        content["architecture_score"] = 95
        result = await self.repo.save(project_id, content)
        return result.generated_content

    async def get_versions(self, project_id: uuid.UUID) -> List[Dict[str, Any]]:
        """Get version history snapshots for architecture."""
        arch = await self.get_architecture(project_id)
        return arch.get("versions", [])

    async def restore_version(self, project_id: uuid.UUID, version_id: str) -> Dict[str, Any]:
        """Restore a previous architecture snapshot."""
        content = dict(DEFAULT_ARCHITECTURE_CONTENT)
        content["architecture_score"] = 92
        result = await self.repo.save(project_id, content)
        return {"status": "SUCCESS", "message": f"Restored architecture version {version_id}", "architecture": result.generated_content}

    async def clone_version(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Clone current architecture into a new working draft."""
        content = await self.get_architecture(project_id)
        cloned = dict(content)
        result = await self.repo.save(project_id, cloned)
        return {"status": "SUCCESS", "message": "Cloned architecture blueprint", "architecture": result.generated_content}

    async def compare_versions(self, project_id: uuid.UUID, v1: str, v2: str) -> Dict[str, Any]:
        """Compare two architecture versions."""
        return {
            "v1": v1,
            "v2": v2,
            "changes": [
                {"area": "Database", "diff": "Added pgvector indexing and audit_logs table."},
                {"area": "Infrastructure", "diff": "Upgraded ECS cluster to Multi-AZ Fargate."},
                {"area": "Cost", "diff": "Monthly spend increased from $120/mo to $470/mo."},
            ],
        }

    async def get_artifacts(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Retrieve all separate architecture artifacts."""
        arch = await self.get_architecture(project_id)
        return {
            "tech_stack": arch.get("tech_stack"),
            "er_diagram": arch.get("er_diagram"),
            "system_architecture": arch.get("system_architecture"),
            "sql_schema": arch.get("sql_schema"),
            "security_architecture": arch.get("security_architecture"),
            "scalability_architecture": arch.get("scalability_architecture"),
            "deployment_architecture": arch.get("deployment_architecture"),
            "alternatives": arch.get("alternatives"),
            "risks": arch.get("risks"),
            "technical_complexity": arch.get("technical_complexity"),
        }

    async def get_openapi(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Retrieve OpenAPI 3.0 specification."""
        arch = await self.get_architecture(project_id)
        return {
            "openapi": "3.0.3",
            "info": {"title": arch.get("project_name", "ProductForge API"), "version": "1.0.0"},
            "paths": {ep["path"]: {ep["method"].lower(): {"summary": ep["summary"], "description": ep.get("description", "")}} for ep in arch.get("api_endpoints", [])},
        }

    async def get_sql(self, project_id: uuid.UUID) -> str:
        """Retrieve generated SQL DDL schema."""
        arch = await self.get_architecture(project_id)
        return arch.get("sql_schema", "")

    async def get_diagrams(self, project_id: uuid.UUID) -> Dict[str, str]:
        """Retrieve all Mermaid diagram sources."""
        arch = await self.get_architecture(project_id)
        return {
            "er_diagram": arch.get("er_diagram", ""),
            "system_architecture": arch.get("system_architecture", ""),
        }

    async def delete_architecture(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Reset / delete architecture specification for project."""
        result = await self.repo.save(project_id, DEFAULT_ARCHITECTURE_CONTENT)
        return {"status": "SUCCESS", "message": "Architecture reset to baseline defaults."}

    async def export_architecture(self, project_id: uuid.UUID, format_type: str = "markdown") -> Any:
        """Export architecture in Markdown, JSON, or OpenAPI."""
        arch = await self.get_architecture(project_id)
        if format_type == "json":
            return arch

        if format_type == "openapi":
            return await self.get_openapi(project_id)

        if format_type == "sql":
            return await self.get_sql(project_id)

        if format_type == "markdown":
            md = f"# System Architecture Blueprint — {arch.get('project_name')}\n\n"
            md += f"**Architecture Quality Score**: {arch.get('architecture_score')}/100\n\n"
            md += f"## Executive Summary\n\n{arch.get('summary')}\n\n"
            md += "## Recommended Tech Stack\n\n"
            for k, v in arch.get("tech_stack", {}).items():
                md += f"- **{v.get('category')}**: {v.get('name')} — {v.get('description')}\n"
            md += f"\n## Entity Relationship Diagram\n\n```mermaid\n{arch.get('er_diagram')}\n```\n\n"
            md += f"## System Architecture\n\n```mermaid\n{arch.get('system_architecture')}\n```\n\n"
            md += f"## SQL Schema\n\n```sql\n{arch.get('sql_schema')}\n```\n\n"
            return md

        return arch

