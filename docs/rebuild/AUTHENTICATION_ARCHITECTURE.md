# ProductForge AI — Authentication Architecture (Phase 1)

## 1. Token & Session Strategy

| Artifact | Purpose | Storage / Hashing | Lifetime |
|---|---|---|---|
| **Access Token (JWT HS256)** | Stateless API bearer auth (`type="access"`, `sub`, `sid`, `jti`, `iat`, `exp`) | Not stored; validated against `User` active/deleted status, `Session.revoked_at`, and `User.password_changed_at` | `ACCESS_TOKEN_EXPIRE_MINUTES` (default `15` min) |
| **Refresh Token (JWT + DB)** | Session renewal & rotation (`type="refresh"`, `sub`, `sid`, `fid`, `jti`, `exp`) | SHA-256 hash stored in `refresh_tokens` with `session_id`, `family_id`, `replaced_by_id`, `revoked_at`; also set as `HttpOnly`, `SameSite=lax`, `Secure` (in prod) cookie `pf_refresh_token` | `REFRESH_TOKEN_EXPIRE_DAYS` (default `7` days) |
| **Session** | Server-side session & device tracking | `sessions` table (`user_id`, `ip_address`, `user_agent`, `last_activity_at`, `revoked_at`) | Revoked on logout, password change/reset, or refresh reuse |
| **Verification Token** | Single-use email verification | Opaque `secrets.token_urlsafe(48)`, SHA-256 hash in `verification_tokens` (`used_at`) | `EMAIL_VERIFICATION_EXPIRE_HOURS` (default `24` hours) |
| **Password Reset Token** | Single-use password reset | Opaque `secrets.token_urlsafe(48)`, SHA-256 hash in `password_resets` (`used_at`) | `PASSWORD_RESET_EXPIRE_MINUTES` (default `30` min) |

## 2. Password Security (`apps/api/app/services/password.py`)

- Uses `bcrypt` directly (`bcrypt.hashpw` / `bcrypt.checkpw`), resolving `passlib 1.7.4` + `bcrypt >= 4.1` runtime incompatibility while remaining compatible with `$2b$`/`$2a$` bcrypt hashes.
- Enforces minimum 8 chars, maximum 72 UTF-8 bytes, uppercase, lowercase, digit, and special character.

## 3. Authentication Endpoints (`/api/v1/auth/*`)

- `POST /register`: Creates user (`is_verified=False`), generates 24h single-use `VerificationToken`, dispatches email via `EmailService`, logs `registration`.
- `POST /verify-email`: Validates token hash, expiry, and `used_at IS NULL`; marks token used and sets `is_verified=True`. Rejects reused or expired tokens (`400`).
- `POST /resend-verification`: Invalidates prior unused tokens for unverified active users and issues a fresh verification token (non-enumerating response).
- `POST /login`: Verifies password, rejects inactive/deleted/unverified accounts (`401`/`403`), creates `Session` + `RefreshToken` family, sets `pf_refresh_token` cookie, returns `TokenResponse`.
- `POST /refresh`: Accepts JSON `refresh_token` or `pf_refresh_token` cookie. Performs **rotation and reuse detection**: if an already-revoked refresh token is presented again, revokes the entire `family_id` and `session_id`, logs `refresh_token_reuse_detected`, and returns `401`.
- `POST /logout`: Revokes active `Session` and associated `RefreshToken`s, clears `pf_refresh_token` cookie.
- `POST /forgot-password`: Invalidates prior unused reset tokens, issues 30-minute single-use `PasswordReset` token, dispatches via `EmailService` (non-enumerating response).
- `POST /reset-password`: Validates single-use non-expired reset token, updates `password_hash` and `password_changed_at`, revokes all user `Session`s and `RefreshToken`s.
- `GET /me`, `GET /sessions`, `DELETE /sessions/{session_id}`: Active session inspection and revocation.

## 4. Email Delivery Abstraction (`apps/api/app/services/email.py`)

- `EMAIL_BACKEND=console` (`DevelopmentEmailBackend`): Stores messages in an in-memory `dev_email_backend.outbox` without logging raw tokens/secrets, and explicitly returns `EmailDeliveryResult(sent=False, backend="development_outbox", ...)` so the system never falsely claims an external email was sent.
- `EMAIL_BACKEND=smtp` (`SMTPEmailBackend`): Dispatches real MIME messages via configured SMTP server with TLS and authentication, returning `sent=True`.
