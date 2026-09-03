# ProductForge AI — System Architecture Specification

## 1. Executive Architecture Overview

ProductForge AI is an enterprise-grade Autonomous AI Chief Product Officer (CPO) and Product Operating System. The platform automates product discovery, competitor intelligence, customer research (JTBD / ICP), MVP scoping, technical architecture generation, sprint planning, and predictive success modeling for modern technology startups.

The system is constructed as a modern monorepo separating concerns into a high-performance **FastAPI (Python 3.11)** backend and a reactive **Next.js 14 (App Router)** frontend, integrated with asynchronous job processing, PostgreSQL persistence, Redis caching, Qdrant vector search, and a LangGraph multi-agent cognitive architecture.

```mermaid
graph TD
    Client[Web Browser / Next.js 14 Client] -->|HTTPS / REST API| Ingress[API Gateway / FastAPI Router]
    Ingress --> Auth[JWT Auth & RBAC Middleware]
    Auth --> APIServices[Domain Services & Modules]
    
    subgraph "Core Orchestration & AI Layer"
        APIServices --> LangGraphEngine[LangGraph Multi-Agent Orchestrator]
        LangGraphEngine --> PMAgent[PM Agent]
        LangGraphEngine --> ArchAgent[Architect Agent]
        LangGraphEngine --> CompAgent[Competitor Agent]
        LangGraphEngine --> PersonaAgent[Persona & Research Agent]
        LangGraphEngine --> RoadmapAgent[Roadmap Agent]
        LangGraphEngine --> ValidationAgent[Idea Validation Agent]
    end

    subgraph "Machine Learning Engine"
        APIServices --> MLEngine[Predictive Success & Risk Engine]
        MLEngine --> XGBoost[XGBoost Classifier / Regressor]
        MLEngine --> Scikit[Scikit-Learn Pipeline]
    end

    subgraph "Data & Vector Infrastructure"
        APIServices --> SQLAlchemy[SQLAlchemy 2.0 Async ORM]
        SQLAlchemy --> Postgres[(PostgreSQL 15)]
        APIServices --> Redis[(Redis 7 Cache / Rate Limiter)]
        LangGraphEngine --> Qdrant[(Qdrant Vector DB)]
    end
```

---

## 2. Frontend Architecture (`apps/web`)

The frontend is built using **Next.js 14** leveraging the App Router, TypeScript, and a Domain/Feature-Driven Architecture.

### Key Architectural Principles
- **Feature-Sliced Modules**: Code is organized inside `src/features/<domain>` (e.g., `mvp`, `roadmap`, `research_intelligence`, `architecture`, `prioritization`, `reports`).
- **State Management**:
  - **Server State**: Managed via `@tanstack/react-query` and `swr` for caching, automatic revalidation, and optimistic mutations.
  - **Client / UI State**: Lightweight, decoupled stores utilizing `zustand` (`auth`, `workspace`, `uiStore`, `workflow-store`).
- **Interactive Visualizations**:
  - **Recharts**: Metric distributions, RICE/MoSCoW priority charts, burn rates, and financial projections.
  - **Mermaid.js & React Zoom Pan Pinch**: Interactive system architecture rendering and zoomable cognitive workflow diagrams.
  - **Framer Motion**: Fluid transitions between planning views, drag-and-drop boards, and executive dashboards.

---

## 3. Backend Architecture (`apps/api`)

The backend is engineered following **Clean Architecture** and **Domain-Driven Design (DDD)** with strict separation of concerns:

```
apps/api/app/
├── core/             # Application config, environment settings, security primitives
├── db/               # Async engine, session factories, base declarative models
├── models/           # SQLAlchemy 2.0 ORM domain entities (Users, Orgs, Projects, etc.)
├── schemas/          # Pydantic v2 validation and serialization contracts
├── repositories/     # Repository layer (generic CRUDBase + domain query specializations)
├── services/         # Business logic layer isolating workflow execution
├── api/              # Versioned API endpoints (REST routes under /api/v1)
├── agents/           # LangGraph stateful multi-agent workflows and cognitive nodes
├── modules/          # Deep domain feature modules (JTBD, MVP, PRD, Architecture, Reports)
└── ml/               # Scikit-learn & XGBoost predictive pipelines and explainability
```

---

## 4. Multi-Agent Cognitive Framework (LangGraph)

The platform utilizes **LangGraph** to coordinate specialized autonomous agents. Each agent operates on a shared state object (`ProjectState`), performing reasoning, validation, and domain-specific code/document generation.

| Agent | Responsibility | Primary Output |
|---|---|---|
| **PM Agent** | High-level orchestration, goal decomposition, PRD generation | Executive PRD, functional requirements |
| **Validation Agent** | Market validation, TAM/SAM/SOM sizing, risk factor scoring | Viability Scorecard, risk breakdown |
| **Competitor Agent** | Competitive analysis, feature gap identification, pricing reverse-engineering | Feature Matrix, Market Gap Map |
| **Persona Agent** | Ideal Customer Profile (ICP) generation, Jobs-to-be-Done (JTBD) mapping | Personas, Empathy & Journey Maps |
| **Architect Agent** | Technical design, schema modeling, API contract generation, cloud topologies | Mermaid Diagrams, SQL DDL, API Specs |
| **Roadmap Agent** | Sprint scheduling, milestone planning, dependency graph resolution | Interactive Gantt & Sprint Backlogs |

---

## 5. Machine Learning Predictive Pipeline

The machine learning subsystem delivers quantifiable risk assessments for product decisions:
- **Success Probability Predictor**: Evaluates startup pitch vectors, market size, competition density, and feature scope against historical startup benchmark datasets using XGBoost.
- **Cost & Runway Estimator**: Analyzes cloud resource requirements (compute, storage, LLM tokens) and developer velocity to compute accurate financial burn-rate projections.
- **Explainability Engine**: Provides feature importance insights (SHAP-inspired attribution) detailing why a given product concept scores high or low.

---

## 6. Multi-Tenant Security & Isolation

- **Authentication**: JWT token pair (15-minute Access Token, 7-day server-tracked Refresh Token).
- **Password Security**: Argon2 / Bcrypt cryptographic password hashing.
- **Multi-Tenancy**: Organization and Project-level tenancy enforced at the database query layer via SQLAlchemy filters and FastAPI dependency injection (`get_current_active_user`, `verify_org_membership`).
- **Audit Logging**: Structured audit entries stored in `audit_logs` tracking sensitive project and configuration modifications.
