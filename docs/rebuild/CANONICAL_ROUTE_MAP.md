# ProductForge AI — Canonical Route Map (Phase 2)

## 1. Public & Auth Routes

| Route | Purpose | Implementation |
|---|---|---|
| `/` | Marketing landing & capability overview | `src/app/page.tsx` |
| `/product` | Lifecycle platform overview | `src/app/product/page.tsx` |
| `/solutions` | Audience workflows (Founders, PMs, Tech Leads) | `src/app/solutions/page.tsx` |
| `/pricing` | Honest billing status notice (Phase 5) | `src/app/pricing/page.tsx` |
| `/about` | Product overview | `src/app/about/page.tsx` |
| `/contact` | Support & self-service recovery links | `src/app/contact/page.tsx` |
| `/auth/login` | Sign in preserving `?next=` + verification hint | `src/app/auth/login/page.tsx` |
| `/auth/register` | Account registration -> `/auth/verify-email` | `src/app/auth/register/page.tsx` |
| `/auth/verify-email` | Auto/manual token verification & resend | `src/app/auth/verify-email/page.tsx` |
| `/auth/forgot-password` | Request single-use reset token | `src/app/auth/forgot-password/page.tsx` |
| `/auth/reset-password` | Set new password using token | `src/app/auth/reset-password/page.tsx` |
| `/invitations/[token]` | Accept or decline workspace invitation | `src/app/invitations/[token]/page.tsx` |
| `/share/[token]` | Public token-gated report viewer (`404`/`410` aware) | `src/app/share/[token]/page.tsx` |

---

## 2. Protected Workspace & Project Routes (`AuthGuard` + `AppShell`)

| Canonical Route | Purpose |
|---|---|
| `/dashboard` | Organization Command Center overview |
| `/dashboard/projects` | Organization project directory |
| `/dashboard/projects/new` | Create project inside active organization |
| `/dashboard/projects/[id]` | Canonical Project Overview linking all 11 lifecycle modules |
| `/dashboard/projects/[id]/validation` | Idea Validation & Market Sizing |
| `/dashboard/projects/[id]/competitors` | Competitor Intelligence (+ `/compare`, `/feature-matrix`, `/market-gaps`, `/pricing`, `/[competitorId]`) |
| `/dashboard/projects/[id]/research` | Customer Research (+ `/compare`, `/icp`, `/journey`) |
| `/dashboard/projects/[id]/planning` | Canonical Product Planning Studio hub (linking `module5-*` & `/releases`) |
| `/dashboard/projects/[id]/architecture` | Architecture Studio (+ `/[architectureId]`, `/[architectureId]/report`) |
| `/dashboard/projects/[id]/roadmap` | Delivery Roadmap & Sprints |
| `/dashboard/projects/[id]/costs` | Financial & Cloud Cost Estimation |
| `/dashboard/projects/[id]/predictions` | ML Success Prediction & SHAP Explainability |
| `/dashboard/projects/[id]/reports` | Executive Report Center (+ `/[reportId]`) |
| `/dashboard/projects/[id]/workflow` | Multi-Agent Orchestration & Checkpoints |
| `/dashboard/projects/[id]/knowledge` | Knowledge Base Document Upload, Search & RAG Chat |

---

## 3. Organization, User Settings & Admin Routes

| Route Group | Canonical Paths | Implementation Status |
|---|---|---|
| **Organizations** | `/organizations`, `/organizations/new`, `/organizations/[orgId]/settings`, `/organizations/[orgId]/settings/members` | **Live against backend APIs** |
| **Organizations (Commercial)** | `/organizations/[orgId]/settings/{billing,api-keys,webhooks,audit-logs}` | **Honest Phase 5 Unavailable State** |
| **User Settings** | `/settings` (-> `/settings/profile`), `/settings/{profile,account,security,notifications}` | **Live against `/users/*` & `/auth/sessions`** |
| **Admin** | `/admin/{tenants,usage,models,jobs}` | **Role-aware UI + Phase 3/4/5 Unavailable State** |

---

## 4. Legacy Compatibility Redirects (`src/components/routing/LegacyRedirect.tsx`)

- `/organizations/create` -> `/organizations/new`
- `/settings/organization` -> `/organizations/{activeWorkspaceId}/settings` (or `/organizations`)
- `/architecture/[id]`, `/project/[id]/architecture` -> `/dashboard/projects/[id]/architecture` (preserving query string)
- `/costs/[id]`, `/project/[id]/costs` -> `/dashboard/projects/[id]/costs`
- `/roadmap/[id]`, `/project/[id]/roadmap` -> `/dashboard/projects/[id]/roadmap`
- `/project/[id]/mvp` -> `/dashboard/projects/[id]/planning`
- `/project/[id]/prediction`, `/project/[id]/predictions` -> `/dashboard/projects/[id]/predictions`
- `/organizations/[orgId]/projects/[projectId]/workflow` -> `/dashboard/projects/[projectId]/workflow`
- `/architecture` & `/architecture/{api,diagrams,infrastructure,schema,versions}` -> resolves active project `/dashboard/projects/[id]/architecture?tab=...` (or `/dashboard/projects`)
- `/costs` & `/costs/{breakdown,cloud,scenarios,team,versions}` -> resolves active project `/dashboard/projects/[id]/costs?tab=...`
- `/roadmap` & `/roadmap/{milestones,releases,sprints,versions}` -> resolves active project `/dashboard/projects/[id]/roadmap?tab=...`
- `/workflows` -> resolves active project `/dashboard/projects/[id]/workflow`
- `/dashboard/{research,personas,roadmaps,architecture,reports}` -> resolves active project `/dashboard/projects/[id]/{research,roadmap,architecture,reports}` (or `/dashboard/projects`)
