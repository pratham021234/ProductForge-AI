# SaaS Readiness Audit (`ProductForge AI`)

> **Phase 1 Update**: Multi-tenancy enforcement (`require_project_access`), authentication lifecycle, rate limiting, CORS, production secret validation, exception handling, Redis lifecycle, and configurable email delivery were upgraded in Phase 1. Commercial SaaS features (billing, metering, AI credits, API keys, webhooks, admin) remain planned for Phase 5.

This audit evaluates production SaaS readiness across 15 operational, security, and commercial dimensions, strictly distinguishing **Implemented**, **Partially Implemented**, **Absent**, and **Unverified** capabilities.

---

## Readiness Scorecard

| # | Capability | Status | Evidence & Exact Gaps |
|---|---|---|---|
| 1 | **Multi-tenancy** | **Partially Implemented (Backend Enforced in Phase 1)** | `require_project_access` now enforces active `Membership` + non-deleted project checks across all project-scoped routers, `workflows.py`, `reports`, and ML routers; `organization_id` + PostgreSQL consistency trigger added to 16 tenant tables in `0056_phase1_stabilization`. **Remaining**: PostgreSQL RLS deferred until connection-pool GUC context middleware is added; frontend workspace header (`X-Organization-ID`) pending Phase 2. |
| 2 | **RBAC** | **Partially Implemented** | `app/dependencies/rbac.py` defines `require_owner`, `require_admin`, `require_member` against `Membership.role` (`owner`, `admin`, `member`), used by `organizations.py`, `memberships.py`, `invitations.py`. **Gaps**: No `viewer` or custom roles; no permission matrix; project-level endpoints mostly skip `require_*` roles; `GET /members` is `pass`; no UI role enforcement. |
| 3 | **Organization invitations** | **Partially Implemented** | `OrganizationInvitation` (`0003`), `POST /organizations/{id}/invite` (`require_admin`), `POST /invitations/{token}/accept`, `POST /invitations/{token}/reject`, and `EmailService.send_invitation_email` are implemented. **Gaps**: Frontend invite-acceptance route & member removal handler pending Phase 2; external delivery requires `EMAIL_BACKEND=smtp`. |
| 4 | **Subscription architecture** | **Absent** | Zero models, schemas, services, routers, plan tiers (`Free`, `Pro`, `Team`, `Enterprise`), seat limits, or entitlement guards anywhere in the codebase. |
| 5 | **Usage metering** | **Absent** | No tracking or aggregation of projects created, documents ingested, storage bytes, reports exported, ML predictions run, or active seats per organization. |
| 6 | **AI credit accounting** | **Absent** | No token counting (`input_tokens`/`output_tokens`), credit wallet/ledger, monthly quota reset, pre-flight balance checks, or per-agent cost attribution. `CostService` only estimates hypothetical startup cloud/AI budgets. |
| 7 | **Payment integration** | **Absent** | No Stripe (or LemonSqueezy/Paddle) SDK, checkout session, customer portal, or invoice/payment-method models. |
| 8 | **Notifications** | **Partially Implemented** | `User.preferences` JSONB + `PUT /users/notifications` persist preferences; `EmailService` now supports configurable `DevelopmentEmailBackend` (non-secret dev outbox, explicitly reporting `sent=False`) and `SMTPEmailBackend` (real SMTP/TLS delivery). **Gaps**: No in-app notifications table or preference-gated notification worker yet; `sonner` `<Toaster />` unmounted on frontend (Phase 2). |
| 9 | **API keys** | **Absent** | Only global third-party provider env keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `QDRANT_API_KEY`) exist. No tenant/user API key generation, prefix/hash storage, scoping, rotation, or `X-API-Key` auth middleware. |
| 10 | **Webhooks** | **Absent** | No inbound webhook signature verification (Stripe, GitHub, etc.) and no outbound tenant webhook endpoints, event catalog, HMAC signing, or retry delivery queue. |
| 11 | **Admin capabilities** | **Absent** | `User` has no `is_superuser`/`platform_role`; no internal admin API or UI for tenant inspection, suspension, impersonation, quota overrides, ML model governance, or billing adjustments. |
| 12 | **Security** | **Implemented (Core Backend) / Partial (Ops)** | **Implemented in Phase 1**: `PasswordService` (`bcrypt`), JWT access/refresh rotation + reuse detection, single-use verification/reset tokens, active/deleted user & session validation, `require_project_access` IDOR protection, secured `workflows.py`, explicit `CORS_ORIGINS`, `validate_production_settings()` fail-fast gate, wired Redis/in-memory `rate_limit_middleware`, `setup_exception_handlers`, `ReportShare.expires_at` enforcement, and hardened avatar uploads (`/static/avatars`). **Remaining**: Multi-replica Redis deployment required for distributed rate limiting; RLS deferred to Phase 3/4. |
| 13 | **Monitoring** | **Partially Implemented** | `JSONFormatter` logger, `setup_exception_handlers(app)`, and `/api/v1/health/{liveness,readiness}` (with real `redis_manager.ping()` and sanitized error responses) are wired in `main.py`. **Gaps**: No OpenTelemetry, Prometheus `/metrics`, Sentry, or LLM latency metrics yet (Phase 5). |
| 14 | **Deployment** | **Partially Implemented / Unverified** | `docker-compose.yml`, `docker/backend/Dockerfile`, and `docker/frontend/Dockerfile` exist. **Gaps**: `.github/workflows/*.yml` are 10-line `echo` placeholders; no production Compose/Helm/Terraform manifests, no non-root backend Dockerfile user, no Alembic migration step in container startup/CI, no multi-worker Gunicorn/Uvicorn config, and `next.config.js` lacks `/api/v1` proxy or standalone output. |
| 15 | **Backups** | **Absent** | Root `scripts/` is empty; `docker-compose.yml` uses local Docker volumes (`postgres_data`, `redis_data`, `qdrant_data`) with zero `pg_dump`, WAL archiving, Qdrant snapshot automation, retention policies, or restore verification drills. |

---

## Unverified Runtime Areas (Could Not Be Verified in Phase 0)
Because no live PostgreSQL, Redis, Qdrant, or LLM API keys were executed against the running stack during this read-only audit:
- Live `alembic upgrade head` execution against Postgres (inspected statically; 3 fatal errors identified in code).
- Live `docker-compose up --build` container runtime startup and cross-service networking.
- Live Google Gemini / OpenAI / Qdrant / Redis runtime throughput and error behavior.
- Frontend E2E rendering and runtime API integration (`apps/web/tests/components/swot/SWOTGrid.test.tsx` cannot run because `vitest` is not installed).
