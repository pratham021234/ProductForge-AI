# ProductForge AI — Security Model (Phase 1)

## 1. Threat Model & Trust Boundaries

1. **Network & CORS Boundary (`apps/api/app/main.py`)**:
   - Explicitly restricts `allow_origins` to non-wildcard `settings.CORS_ORIGINS` (default `["http://localhost:3000"]`) with `allow_credentials=True`.
   - Restricts `allow_methods` and `allow_headers` (`Authorization`, `Content-Type`, `X-Organization-ID`, `X-Request-ID`).
2. **Production Configuration Gate (`apps/api/app/core/config.py`)**:
   - `Settings.validate_production_settings()` executes in FastAPI `lifespan` on startup.
   - When `ENVIRONMENT=production`, startup **refuses** if `SECRET_KEY` or `JWT_SECRET` uses weak defaults, contains `change-in-production`, or is `< 32` characters; if `CORS_ORIGINS` is empty or contains `*`; if `AUTH_COOKIE_SECURE` is `False`; or if `EMAIL_BACKEND=smtp` without `SMTP_HOST`.
3. **Exception & Error Hygiene (`apps/api/app/core/exceptions.py`)**:
   - `setup_exception_handlers(app)` is registered in `main.py`, ensuring unhandled exceptions, SQLAlchemy errors, and validation errors return sanitized JSON without leaking stack traces or DB URLs.
   - `/api/v1/health/readiness` logs errors server-side and returns `"error"` / `"disconnected"` without exposing raw exception strings.
4. **Rate Limiting (`apps/api/app/core/rate_limit.py`)**:
   - `rate_limit_middleware` is registered on HTTP requests.
   - Uses Redis sorted-set sliding window (`ZREMRANGEBYSCORE` + `ZCARD` + `ZADD` with unique millisecond+UUID members) when Redis is connected, and a thread-safe `InMemorySlidingWindowLimiter` fallback when Redis is unavailable.
   - Tighter auth limit (`RATE_LIMIT_AUTH`, default `10/minute`) protects `/auth/{login,register,forgot-password,reset-password,resend-verification,refresh}`; global limit (`RATE_LIMIT_GLOBAL`, default `100/minute`) protects general routes.
5. **Upload & Static Content Hardening**:
   - `UserSettingsService.upload_avatar` validates MIME content type (`image/jpeg`, `image/png`, `image/webp`), enforces a 2 MB maximum payload, assigns UUID-based filenames, and serves from `/static/avatars` (`StaticFiles`).
   - `knowledge_base/service.py` sanitizes uploaded filenames with `os.path.basename`.

## 2. Authorization Architecture

- **User Identity (`app/dependencies/auth.py`)**:
  - Rejects non-access tokens (`payload.get("type") != "access"`).
  - Rejects missing, inactive (`is_active == False`), or soft-deleted (`deleted_at IS NOT NULL`) users.
  - Enforces active `Session` validation when `sid` claim is present.
  - Enforces `iat >= password_changed_at` so password changes/resets immediately invalidate older access tokens.
- **Organization RBAC (`app/dependencies/rbac.py`)**:
  - `require_owner` (`["owner"]`), `require_admin` (`["owner", "admin"]`), `require_member` (`["owner", "admin", "member"]`).
- **Centralized Project Authorization (`require_project_access` in `app/api/dependencies.py`)**:
  - Enforces user authentication, non-deleted project lookup, active `Membership` verification, and uniform **`404 Project not found`** when a project does not exist OR belongs to another organization (preventing cross-tenant IDOR and existence enumeration).
  - Enforces **`403 Forbidden`** when an authenticated organization member lacks the required role (`owner`/`admin` or creator-for-member).
  - `get_project_with_access` and `reports/router.py:verify_project_access` enforce the same active-membership rule (eliminating the removed-creator bypass).
- **Workflow & Public Share Security**:
  - All `/api/v1/workflows/*` endpoints enforce `require_project_read` / `require_project_write`, restrict checkpoint approvals to owners/admins or the project creator, validate `decision` (`APPROVE | REJECT | REGENERATE`), and log mutations to `audit_logs`.
  - `/api/v1/share/{share_token}` enforces `ReportShare.expires_at` (`410 Gone` when expired).

## 3. Remaining Security Limitations (To Address in Later Phases)
- Rate-limiter in-memory fallback is per-process; production multi-replica deployments must run Redis.
- PostgreSQL Row-Level Security (RLS) is evaluated in `TENANT_ISOLATION.md` and deferred until async connection-pool session-context middleware is added.
- Resource-specific legacy modules (`jtbd`, `journey_mapping`, `mvp`, `prd`, `module5_*`, `module6_architecture`) still contain pre-existing sync `Session` or missing-table/service bugs documented in Phase 0; their HTTP routes now enforce tenant authorization at the boundary.
