# Authentication Architecture (Phase 0.3)

ProductForge AI uses a robust JSON Web Token (JWT) based authentication architecture designed for multi-tenant SaaS environments.

## 1. Token Strategy
We implement a two-token system:
- **Access Tokens (JWT)**: Short-lived tokens (15 minutes). Sent via the `Authorization: Bearer <token>` header. Contains the user's UUID in the `sub` claim.
- **Refresh Tokens (JWT)**: Long-lived tokens (7 days). Stored in the database (`refresh_tokens` table) to allow for immediate, server-side revocation.

## 2. Password Security
Passwords are hashed using **Argon2 / Bcrypt**.
Enforced constraints on registration:
- Minimum 8 characters
- 1 Uppercase, 1 Lowercase
- 1 Number, 1 Special Character

## 3. Route Protection
- **Backend**: API endpoints are protected using FastAPI `Depends(get_current_user)`. This decodes the Access Token, verifies expiration, and loads the User object asynchronously.
- **Frontend**: The `AuthGuard` React component wraps protected Next.js routes. The custom Axios instance intercepts `401 Unauthorized` responses and silently requests a new Access Token using the stored Refresh Token without disrupting the user experience.

## 4. API Endpoints
All routes under `/api/v1/auth/`:
- `POST /register`: Creates a user, hashes password, triggers verification email.
- `POST /login`: Validates credentials, issues JWT pair, creates `Session` record.
- `POST /refresh`: Rotates tokens.
- `GET /me`: Returns the authenticated user payload.
- `POST /logout`: Revokes the current session and refresh token.

## 5. Security & Rate Limiting
In production, a Redis cache should be attached to the FastAPI application to implement Token Bucket rate-limiting (e.g. 5 requests per 15 minutes for `/login`) to prevent brute-forcing.
