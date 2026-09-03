# ProductForge AI - Coding Standards

## 1. Naming Conventions
- **TypeScript/JavaScript**: camelCase for variables and functions. PascalCase for React components, classes, and interfaces.
- **Python**: snake_case for variables, functions, and module names. PascalCase for classes and Pydantic models.
- **Directories**: kebab-case for all directory names (e.g., user-auth).

## 2. Imports
- Use absolute imports wherever possible (e.g., @/features/auth/... in Next.js, pp.services.auth in FastAPI).

## 3. Error Handling
- **Backend**: Use custom exception classes derived from a base application exception. Catch at the middleware level to return standardized JSON errors: { "error": { "code": "...", "message": "..." } }.
- **Frontend**: Handle API errors globally using Axios interceptors or TanStack Query's onError callbacks.

## 4. Type Safety
- **TypeScript**: strict: true must be enabled. No ny types allowed. Use unknown if necessary and type narrow.
- **Python**: Type hinting is required for all function signatures. Code must pass mypy strict checks.
