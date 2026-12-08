# SaaS Readiness Audit (`ProductForge AI`)

This audit evaluates production SaaS readiness across 15 operational, security, and commercial dimensions, strictly distinguishing **Implemented**, **Partially Implemented**, **Absent**, and **Unverified** capabilities.

---

## Readiness Scorecard

| # | Capability | Status | Evidence & Exact Gaps |
|---|---|---|---|
| 1 | **Multi-tenancy** | **Partially Implemented** | `Organization` + `Membership` + `projects.organization_id` exist, and `organizations.py`, `projects.py`, `dashboard.py`, `reports` enforce membership. **Broken** across ~20+ other routers (`get_project_with_access` in `dependencies.py` never checks `organization_id`; `workflows.py` is unauthenticated; `knowledge_base`/`mvp`/`ml` reference nonexistent `current_user.current_organization_id` or `organization_id`; ML models are global). No PostgreSQL RLS. |
| 2 | **RBAC** | **Partially Implemented** | `app/dependencies/rbac.py` defines `require_owner`, `require_admin`, `require_member` against `Membership.role` (`owner`, `admin`, `member`), used by `organizations.py`, `memberships.py`, `invitations.py`. **Gaps**: No `viewer` or custom roles; no permission matrix; project-level endpoints mostly skip `require_*` roles; `GET /members` is `pass`; no UI role enforcement. |
| 3 | **Organization invitations** | **Partially Implemented** | `OrganizationInvitation` table (`0003`), `POST /organizations/{id}/invite` (`require_admin`), and `POST /invitations/{token}/accept` exist in DB. **Gaps**: `POST /invitations/{token}/reject` is `pass`; no email delivery (mock log only); no frontend invite-acceptance route; org settings "Remove" member button has no handler. |
| 4 | **Subscription architecture** | **Absent** | Zero models, schemas, services, routers, plan tiers (`Free`, `Pro`, `Team`, `Enterprise`), seat limits, or entitlement guards anywhere in the codebase. |
| 5 | **Usage metering** | **Absent** | No tracking or aggregation of projects created, documents ingested, storage bytes, reports exported, ML predictions run, or active seats per organization. |
| 6 | **AI credit accounting** | **Absent** | No token counting (`input_tokens`/`output_tokens`), credit wallet/ledger, monthly quota reset, pre-flight balance checks, or per-agent cost attribution. `CostService` only estimates hypothetical startup cloud/AI budgets. |
| 7 | **Payment integration** | **Absent** | No Stripe (or LemonSqueezy/Paddle) SDK, checkout session, customer portal, or invoice/payment-method models. |
| 8 | **Notifications** | **Partially Implemented (Stubbed)** | `User.preferences` JSONB + `PUT /api/v1/users/notifications` + `/settings/notifications` UI persist toggles, and `NotificationProvider` shows client-side toasts. **Gaps**: `EmailVerificationService` (`app/services/email.py`) only logs `MOCK EMAIL: ...` (leaking tokens to logs); no SMTP/SES/SendGrid/Resend, no in-app notifications table, no async delivery pipeline; `Header.tsx` bell shows a hardcoded static toast; `sonner` `<Toaster />` is unmounted. |
| 9 | **API keys** | **Absent** | Only global third-party provider env keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `QDRANT_API_KEY`) exist. No tenant/user API key generation, prefix/hash storage, scoping, rotation, or `X-API-Key` auth middleware. |
| 10 | **Webhooks** | **Absent** | No inbound webhook signature verification (Stripe, GitHub, etc.) and no outbound tenant webhook endpoints, event catalog, HMAC signing, or retry delivery queue. |
| 11 | **Admin capabilities** | **Absent** | `User` has no `is_superuser`/`platform_role`; no internal admin API or UI for tenant inspection, suspension, impersonation, quota overrides, ML model governance, or billing adjustments. |
| 12 | **Security** | **Partially Implemented (Critical Gaps)** | **Implemented**: `PasswordService` (bcrypt/passlib + complexity rules), HS256 JWT (`TokenService`), `AuditLog` table, Pydantic validation. **Critical Gaps**: (a) `CORS allow_origins=["*"]` with `allow_credentials=True`; (b) weak default `SECRET_KEY`/`JWT_SECRET` in `config.py` & `docker-compose.yml`; (c) unauthenticated `workflows.py`; (d) broken `get_project_with_access` IDOR; (e) `get_current_user` doesn't check `is_active`/`deleted_at`; (f) auth verification/refresh/logout/reset endpoints missing & tokens have `expires_at=now()`; (g) `public_router.py` ignores `ReportShare.expires_at`; (h) `upload_avatar` lacks MIME/size/path validation; (i) rate limiting (`app/core/rate_limit.py`) is unwired and buggy. |
| 13 | **Monitoring** | **Partially Implemented / Unverified** | `JSONFormatter` logger (`app/core/logger.py`) and `/api/v1/health` (`/liveness`, `/readiness`) exist. **Gaps**: `setup_exception_handlers` is unwired in `main.py`; no OpenTelemetry, Prometheus `/metrics`, Sentry/error tracking, structured request-ID correlation, LLM latency/failure metrics, or alerting. Redis health check always reports `"disconnected"` because `redis_manager.connect()` is never called. |
| 14 | **Deployment** | **Partially Implemented / Unverified** | `docker-compose.yml`, `docker/backend/Dockerfile`, and `docker/frontend/Dockerfile` exist. **Gaps**: `.github/workflows/*.yml` are 10-line `echo` placeholders; no production Compose/Helm/Terraform manifests, no non-root backend Dockerfile user, no Alembic migration step in container startup/CI, no multi-worker Gunicorn/Uvicorn config, and `next.config.js` lacks `/api/v1` proxy or standalone output. |
| 15 | **Backups** | **Absent** | Root `scripts/` is empty; `docker-compose.yml` uses local Docker volumes (`postgres_data`, `redis_data`, `qdrant_data`) with zero `pg_dump`, WAL archiving, Qdrant snapshot automation, retention policies, or restore verification drills. |

---

## Unverified Runtime Areas (Could Not Be Verified in Phase 0)
Because no live PostgreSQL, Redis, Qdrant, or LLM API keys were executed against the running stack during this read-only audit:
- Live `alembic upgrade head` execution against Postgres (inspected statically; 3 fatal errors identified in code).
- Live `docker-compose up --build` container runtime startup and cross-service networking.
- Live Google Gemini / OpenAI / Qdrant / Redis runtime throughput and error behavior.
- Frontend E2E rendering and runtime API integration (`apps/web/tests/components/swot/SWOTGrid.test.tsx` cannot run because `vitest` is not installed).
