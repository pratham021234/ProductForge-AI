# Database Architecture & Foundation (Phase 0.2)

This document outlines the database foundation for ProductForge AI. We use **PostgreSQL** with **SQLAlchemy 2.0 (Async)** and **Alembic** for migrations.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string username UK
        string full_name
        string hashed_password
        boolean is_active
        boolean is_verified
        datetime created_at
        datetime updated_at
    }

    ORGANIZATIONS {
        uuid id PK
        string name
        string slug UK
        uuid owner_id FK
        datetime created_at
    }

    MEMBERSHIPS {
        uuid id PK
        uuid user_id FK
        uuid organization_id FK
        string role
        uuid invited_by FK
        datetime joined_at
    }

    PROJECTS {
        uuid id PK
        uuid organization_id FK
        uuid created_by FK
        string name
        string status
        boolean archived
        datetime created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        uuid organization_id FK
        string action
        jsonb metadata
        datetime created_at
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        string refresh_token_hash UK
        datetime expires_at
        boolean revoked
    }

    USERS ||--o{ ORGANIZATIONS : "owns"
    USERS ||--o{ MEMBERSHIPS : "has"
    ORGANIZATIONS ||--o{ MEMBERSHIPS : "contains"
    ORGANIZATIONS ||--o{ PROJECTS : "has"
    USERS ||--o{ PROJECTS : "creates"
    USERS ||--o{ SESSIONS : "authenticates"
    ORGANIZATIONS ||--o{ AUDIT_LOGS : "logs"
```

## Repositories & Clean Architecture

Business logic never accesses the database directly. All database access goes through the Repository Layer (`app.repositories`). 
- **CRUDBase**: Generic class handling standard Create, Read, Update, Delete.
- **Specific Repositories**: Inherit from `CRUDBase` to add domain-specific queries (e.g., `get_by_email`).

## Migrations Guide (Alembic)

To run migrations locally:

1. Create a new revision (after modifying models):
   `alembic revision --autogenerate -m "description"`
2. Apply migrations to the database:
   `alembic upgrade head`
3. Rollback one migration:
   `alembic downgrade -1`

## Setup & Seeding

1. Start Postgres (via Docker Compose, once fully setup).
2. Set `DATABASE_URL` in your `.env`.
3. Apply migrations: `alembic upgrade head`.
4. Run the seed script:
   `PYTHONPATH=apps/api python apps/api/scripts/seed.py`
