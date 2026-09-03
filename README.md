<div align="center">

# 🚀 ProductForge AI
### *The Autonomous AI Chief Product Officer & Product Operating System for Startups*

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/Orchestration-LangGraph-FF6F00?style=for-the-badge)](https://langchain-ai.github.io/langgraph/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2015-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Cache-Redis%207-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![Qdrant](https://img.shields.io/badge/Vector_DB-Qdrant-red?style=for-the-badge)](https://qdrant.tech/)
[![Docker](https://img.shields.io/badge/Containers-Docker%20Compose-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

<p align="center">
  <b>ProductForge AI</b> is an intelligent, multi-agent platform designed to transform raw startup ideas into validated, production-ready product strategies. From competitive teardowns and customer empathy mapping to automated PRD drafting, technical architecture diagrams, and ML-powered startup success prediction.
</p>

[Key Features](#-key-features) •
[Architecture](#-architecture) •
[Repository Layout](#-repository-layout) •
[Getting Started](#-getting-started) •
[Environment Configuration](#-environment-configuration) •
[API & Endpoints](#-api-endpoints) •
[Multi-Agent System](#-multi-agent-system-langgraph)

---

</div>

## 🌟 Key Features

### 1. 🎯 Autonomous Idea & Market Validation
- **Viability Scoring**: Automated feasibility and viability calculations based on market demand, technological complexity, and business model risk.
- **TAM / SAM / SOM Market Sizing**: Top-down and bottom-up market estimation algorithms.
- **Risk Assessment Matrix**: Categorized risk profiling (Execution, Market, Technical, Financial) with mitigating hypotheses.

### 2. 🔍 Competitor Intelligence & Market Gaps
- **Automated Competitor Discovery**: Ingests market players, analyzes pricing tiers, positioning statements, and core value propositions.
- **Dynamic Feature Matrix**: Compares feature parity across competitors with side-by-side differentiators.
- **Market Gap Discovery**: Uncovers underserved niches, unaddressed customer pain points, and strategic market whitespace opportunities.

### 3. 👥 Customer Research & JTBD Framework
- **Ideal Customer Profile (ICP) Generation**: High-precision demographic and firmographic customer targeting.
- **Jobs-to-be-Done (JTBD) Mapping**: Formulates core emotional, social, and functional jobs, along with Push/Pull/Habit/Anxiety forces.
- **Dynamic User Personas & Empathy Maps**: Generates multi-dimensional buyer and user personas.
- **Unified Journey Mapping**: Tracks touchpoints, emotions, and friction points across the customer lifecycle.

### 4. ⚡ Lean MVP Scoping & Feature Prioritization
- **Automated Feature Extraction**: Extracts concrete product capabilities directly from customer pain points and competitor gaps.
- **Prioritization Frameworks**: Interactive boards supporting **MoSCoW** (Must, Should, Could, Won't) and **RICE** (Reach, Impact, Confidence, Effort) scoring.
- **MVP Scope Board**: Enforces strict Lean MVP scope boundaries, preventing feature creep.

### 5. 📄 Autonomous PRD Generator
- **Enterprise-Grade PRDs**: Generates comprehensive Product Requirement Documents including Executive Summaries, Problem Statements, User Personas, User Stories with Acceptance Criteria, and Edge Cases.
- **Live Markdown & PDF Viewer**: Interactive editing, version control, and instant document export.

### 6. 🏗️ Technical Architecture & Blueprint Studio
- **System Diagram Generation**: Interactive Mermaid.js architectural visualizations (Frontend, API, Worker, Cache, DB topologies).
- **RESTful API Contracts**: Automatically specifies request/response schemas, HTTP verbs, and authentication requirements.
- **Database Schema Modeling**: Generates optimized PostgreSQL DDL scripts with UUID primary keys and relationship constraints.
- **Cloud Infrastructure Topology**: Cloud recommendations (AWS/GCP/Azure) with compute, database, and networking specifications.

### 7. 📅 Agile Roadmap & Sprint Planning
- **Sprint Backlog Generation**: Converts PRD requirements into sprint-ready developer backlogs.
- **Quarterly Milestones & Gantt Charts**: Interactive timeline visualization with milestone dependencies.
- **Dependency Graphs**: Identifies blockers and critical path timelines.

### 8. 💰 Cloud Cost & Financial Runway Estimator
- **Infrastructure Cost Breakdown**: Estimates AWS/GCP hosting, managed databases, Redis clusters, and vector DB costs.
- **AI / LLM Token Budgeting**: Estimates model operational costs based on expected API call volume and token usage.
- **Runway & Burn Modeling**: Projected monthly burn rate and headcount modeling.

### 9. 🤖 ML Predictive Success & Risk Engine
- **Success Probability Predictor**: Scikit-Learn & XGBoost models trained on startup benchmark datasets to forecast launch success odds.
- **Feature Importance & Explainability**: Transparent insights detailing why a concept scored high or low across key dimensions.

### 10. 📊 Executive Reporting & Secure Sharing
- **Multi-Format Export**: Generates professional PDF, Markdown, and JSON executive briefs.
- **Public Share Links**: Generates secure token-gated links (`/share/[token]`) for external stakeholders and investors.
- **Multi-Tenancy & RBAC**: Organization-level workspaces, role-based access control, and comprehensive audit logs.

---

## 🏛️ Architecture

```mermaid
graph TB
    subgraph Frontend ["Frontend Layer (apps/web)"]
        Next["Next.js 14 App Router"]
        Tailwind["Tailwind CSS + Lucide Icons"]
        Zustand["Zustand State Stores"]
        TanStack["TanStack React Query / SWR"]
        Charts["Recharts + Mermaid.js"]
    end

    subgraph Backend ["Backend Layer (apps/api)"]
        FastAPI["FastAPI (Python 3.11)"]
        JWTAuth["JWT Auth & Security Middleware"]
        DomainServices["Clean Architecture Domain Services"]
        SQLA["SQLAlchemy 2.0 (Async)"]
    end

    subgraph AI ["Cognitive & ML Layer"]
        LangGraph["LangGraph Multi-Agent Orchestrator"]
        Agents["Specialized Agents (PM, Architect, Roadmap, Competitor)"]
        LLM["Google Gemini & OpenAI"]
        MLPipeline["Scikit-learn & XGBoost Predictive Engine"]
    end

    subgraph Data ["Data & Storage Layer"]
        PG[("PostgreSQL 15")]
        RedisDB[("Redis 7 Cache / Rate Limiting")]
        QdrantDB[("Qdrant Vector DB")]
    end

    Next -->|REST API Calls| FastAPI
    FastAPI --> JWTAuth
    JWTAuth --> DomainServices
    DomainServices --> SQLA
    SQLA --> PG
    DomainServices --> RedisDB
    DomainServices --> LangGraph
    LangGraph --> Agents
    Agents --> LLM
    Agents --> QdrantDB
    DomainServices --> MLPipeline
```

---

## 📁 Repository Layout

```
ProductForge AI/
├── apps/
│   ├── api/                          # FastAPI Backend Application (Python 3.11)
│   │   ├── alembic/                  # Database migration scripts
│   │   ├── app/
│   │   │   ├── agents/               # LangGraph multi-agent cognitive architecture
│   │   │   ├── api/                  # Versioned API routes (/api/v1/...)
│   │   │   ├── core/                 # App configuration, security, JWT handling
│   │   │   ├── db/                   # Database engine, base models, session management
│   │   │   ├── ml/                   # Machine learning models, training, inference
│   │   │   ├── models/               # SQLAlchemy ORM database models
│   │   │   ├── modules/              # Domain features (PRD, MVP, JTBD, Architecture)
│   │   │   ├── repositories/         # Database repository pattern layer
│   │   │   ├── schemas/              # Pydantic validation schemas
│   │   │   └── services/             # Core business logic services
│   │   ├── tests/                    # Pytest test suite
│   │   ├── requirements.txt          # Python dependencies
│   │   └── .env.example              # API environment variable template
│   │
│   └── web/                          # Next.js 14 Frontend Application (TypeScript)
│       ├── public/                   # Static assets, fonts, icons
│       ├── src/
│       │   ├── app/                  # Next.js App Router (Dashboard, Auth, Projects)
│       │   ├── components/           # Reusable UI component library
│       │   ├── features/             # Feature-sliced modules (MVP, PRD, Roadmap, etc.)
│       │   ├── hooks/                # Custom React & data hooks
│       │   ├── lib/                  # Axios HTTP client, theme configuration
│       │   ├── providers/            # React Query, Auth, and Theme providers
│       │   ├── stores/               # Zustand application stores
│       │   └── types/                # TypeScript interface and type definitions
│       ├── package.json              # Frontend dependencies
│       └── tailwind.config.js        # Tailwind CSS styling configuration
│
├── docker/                           # Docker infrastructure configurations
│   ├── backend/                      # Backend service Dockerfile
│   └── frontend/                     # Frontend service Dockerfile
│
├── docs/                             # Architecture and domain documentation
│   ├── architecture.md               # System architecture and cognitive framework
│   ├── authentication.md             # JWT auth, token rotation, and security specifications
│   ├── coding_standards.md           # Engineering guidelines for Python & TypeScript
│   └── database.md                   # Database schema documentation and ER diagrams
│
├── docker-compose.yml                # Full stack container orchestration
├── package.json                      # Monorepo root workspace configuration
└── README.md                         # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your host system:
- **Node.js**: v18.0+ & `npm` v9.0+
- **Python**: v3.11+
- **PostgreSQL**: v15+ (or run via Docker)
- **Redis**: v7+ (or run via Docker)
- **Qdrant**: v1.7+ (or run via Docker)

---

### Option 1: Quickstart with Docker Compose (Recommended)

The easiest way to spin up the complete ProductForge AI stack is using Docker Compose:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/pratham021234/ProductForge-AI.git
   cd ProductForge-AI
   ```

2. **Configure environment variables**:
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env.local
   ```

3. **Start all services**:
   ```bash
   docker-compose up -d --build
   ```

4. **Verify running containers**:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **Qdrant Web Console**: [http://localhost:6333/dashboard](http://localhost:6333/dashboard)

---

### Option 2: Local Development Setup

#### 1. Backend Setup (`apps/api`)

1. Navigate to the API directory:
   ```bash
   cd apps/api
   ```

2. Create and activate a Python virtual environment:
   ```bash
   # On macOS / Linux:
   python3.11 -m venv venv
   source venv/bin/activate

   # On Windows (PowerShell):
   py -3.11 -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Install required Python packages:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. Configure your `.env` file:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and configure your database credentials and AI API keys (`GEMINI_API_KEY` or `OPENAI_API_KEY`).*

5. Run database migrations with Alembic:
   ```bash
   alembic upgrade head
   ```

6. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   *Interactive Swagger docs will be live at [http://localhost:8000/docs](http://localhost:8000/docs).*

---

#### 2. Frontend Setup (`apps/web`)

1. From the repository root, install Node dependencies:
   ```bash
   npm install
   ```

2. Configure frontend environment variables:
   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```

3. Run the Next.js development server:
   ```bash
   npm run dev
   # Or directly inside apps/web:
   # cd apps/web && npm run dev
   ```
   *The application will be accessible at [http://localhost:3000](http://localhost:3000).*

---

## ⚙️ Environment Configuration

### Backend (`apps/api/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `PROJECT_NAME` | Name displayed in OpenAPI documentation | `"ProductForge AI API"` |
| `API_V1_STR` | Prefix for version 1 API routes | `"/api/v1"` |
| `ENVIRONMENT` | Environment stage (`development` / `production`) | `development` |
| `DATABASE_URL` | Async PostgreSQL connection string | `postgresql+asyncpg://postgres:postgres@localhost:5432/productforge` |
| `REDIS_URL` | Redis instance connection string | `redis://localhost:6379/0` |
| `SECRET_KEY` | Cryptographic secret for signing operations | `super-secret-key-change-in-production` |
| `JWT_SECRET` | Secret key for issuing and validating JWTs | `super-secret-jwt-change-in-production` |
| `ACCESS_TOKEN_EXPIRE_MINUTES`| Access token lifespan in minutes | `11520` (8 days) |
| `GEMINI_API_KEY` | Google Gemini API key for autonomous agents | `AIzaSy...` |
| `OPENAI_API_KEY` | OpenAI API key (optional alternative) | `sk-...` |
| `QDRANT_URL` | Qdrant vector database URL | `http://localhost:6333` |

### Frontend (`apps/web/.env.local`)

| Variable | Description | Default / Example |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Base URL of the web frontend application | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Base URL of the FastAPI backend endpoints | `http://localhost:8000/api/v1` |
| `NEXT_PUBLIC_ENABLE_BETA_FEATURES` | Toggle experimental features in the UI | `false` |

---

## 🔌 API Endpoints

The API is fully documented using Swagger UI at `/docs` and ReDoc at `/redoc`. Key endpoint groups:

| Method | Endpoint | Description |
|---|---|---|
| **POST** | `/api/v1/auth/register` | Register new user account |
| **POST** | `/api/v1/auth/login` | Authenticate and obtain JWT access & refresh tokens |
| **POST** | `/api/v1/auth/refresh` | Rotate access token using a valid refresh token |
| **GET** | `/api/v1/auth/me` | Fetch currently authenticated user profile |
| **GET / POST** | `/api/v1/projects` | List or create product exploration workspaces |
| **POST** | `/api/v1/ideas/validate` | Execute automated idea validation & scoring |
| **GET / POST** | `/api/v1/competitors` | Manage competitors & retrieve automated analysis |
| **GET** | `/api/v1/feature-matrix` | Generate comparative feature matrix |
| **GET / POST** | `/api/v1/customer-research` | Manage ICPs, personas, and JTBD maps |
| **POST** | `/api/v1/mvp/scope` | Compute and persist Lean MVP scope |
| **POST** | `/api/v1/prioritization` | Score features via MoSCoW and RICE algorithms |
| **POST** | `/api/v1/prd/generate` | Generate full-length Product Requirement Document |
| **GET / POST** | `/api/v1/architectures` | Generate system blueprints, Mermaid charts & SQL DDL |
| **GET / POST** | `/api/v1/roadmaps` | Manage sprint releases, milestones & Gantt views |
| **POST** | `/api/v1/costs/estimate` | Compute infrastructure and operational burn forecasts |
| **POST** | `/api/v1/predictions` | Run ML model for startup success probability |
| **GET** | `/api/v1/reports/export` | Export report to PDF, Markdown, or JSON |
| **GET** | `/api/v1/share/{token}` | Retrieve publicly shared executive report |

---

## 🧠 Multi-Agent System (LangGraph)

ProductForge AI uses **LangGraph** to coordinate a team of specialized AI agents:

```mermaid
stateDiagram-v2
    [*] --> InputNode: Project Concept Input
    InputNode --> ValidationAgent: Market Viability & Risk
    ValidationAgent --> CompetitorAgent: Competitor Discovery & Analysis
    CompetitorAgent --> PersonaAgent: ICP & JTBD Extraction
    PersonaAgent --> PMAgent: Feature Extraction & PRD Generation
    PMAgent --> HumanApproval: User Review & Scope Approval
    HumanApproval --> ArchitectAgent: Technical Architecture & Schema
    HumanApproval --> RoadmapAgent: Sprint & Milestone Planning
    ArchitectAgent --> CostAgent: Infrastructure Cost Estimation
    RoadmapAgent --> MLEngine: Success Probability Prediction
    CostAgent --> ReportNode: Synthesis & Final Executive Dossier
    MLEngine --> ReportNode
    ReportNode --> [*]
```

---

## 🧪 Testing

### Backend Unit & Integration Tests
```bash
cd apps/api
pytest tests/ -v
```

### Frontend Tests & Type Checking
```bash
# Typecheck TypeScript
npm run build --workspace=apps/web

# Run linter
npm run lint --workspace=apps/web
```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Engineered with precision for ambitious product founders and engineering teams.</sub>
</div>
