# ProductForge AI — Auth UI Implementation (Phase 2)

## 1. Token & Storage Security Model (`src/stores/auth.ts` & `src/lib/api.ts`)

- **No Refresh Tokens in Web Storage**: `useAuthStore` does **not** persist tokens to `localStorage` or `sessionStorage`. On `setAuth` and `logout`, any legacy `auth-storage` or `token` keys are actively removed.
- **In-Memory Access Token**: `accessToken` is held strictly in Zustand memory (`15`-minute JWT lifetime) and attached to requests via Axios interceptor (`Authorization: Bearer <accessToken>`).
- **Cookie-Backed Refresh (`pf_refresh_token`)**: Axios is configured with `withCredentials: true` so the browser automatically sends the `HttpOnly` `pf_refresh_token` cookie on `POST /api/v1/auth/refresh` and `POST /api/v1/auth/logout`.

## 2. Single-Flight Refresh & Session Restoration

- `refreshAccessToken()` (`src/lib/api.ts`) shares a module-level `refreshPromise` across concurrent callers. If multiple queries receive `401` simultaneously, only one `POST /auth/refresh` executes; all retried requests receive the rotated `access_token`.
- Infinite loops are prevented via `originalRequest._retry = true` and `SKIP_REFRESH_PATHS` (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/verify-email`, `/auth/resend-verification`, `/auth/forgot-password`, `/auth/reset-password`).
- On refresh failure, `clearClientSession()` clears auth, workspace state, and React Query caches, then redirects to `/auth/login?next=<encoded-current-path>`.
- `AuthGuard` (`src/components/AuthGuard.tsx`) calls `restoreSession()` on protected page loads when `accessToken` is empty in memory, silently hydrating from the `HttpOnly` cookie or redirecting to `/auth/login?next=...`.

## 3. Auth & Invitation Flows Connected to Phase 1 Backend APIs

- `/auth/login` -> `POST /auth/login` + `GET /auth/me` -> validates `next` (relative-only open-redirect guard) -> surfaces unverified email action link.
- `/auth/register` -> `POST /auth/register` -> redirects to `/auth/verify-email?email=...`.
- `/auth/verify-email` -> `POST /auth/verify-email` (auto on `?token=` or manual) + `POST /auth/resend-verification`.
- `/auth/forgot-password` -> `POST /auth/forgot-password` (reflecting honest `email_dispatched` status).
- `/auth/reset-password` -> `POST /auth/reset-password` (`{ token, new_password }`).
- `/settings/security` -> `PUT /users/change-password`, `GET /auth/sessions`, `DELETE /auth/sessions/{session_id}`.
- `/invitations/[token]` -> `POST /invitations/{token}/accept` & `POST /invitations/{token}/reject`, preserving `?next=/invitations/[token]` across sign-in/registration.
- Header & Mobile Drawer **Sign out** -> `POST /auth/logout` -> clears state & redirects to `/auth/login`.
