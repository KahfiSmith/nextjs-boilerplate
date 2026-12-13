# 02 — Clarification: Authentication & Session Management

## Open Questions & Decisions
| # | Question / Ambiguity | Decision | Rationale |
|---|---|---|---|
| Q1 | Where should the access token live? | In-memory Zustand store (`useAuthStore`), non-persisted | Prevents XSS theft from `localStorage` / `sessionStorage` (see `docs/adr/ADR-001-in-memory-auth-session.md`) |
| Q2 | How to prevent concurrent refresh race conditions? | Single-flight promise in `src/lib/api/client.ts` | Backend revokes token family on reuse (`docs/adr/ADR-002-single-flight-refresh.md`) |
| Q3 | Should `middleware.ts` enforce auth? | No, keep pass-through + client-side guards | Refresh cookie is backend-owned; access token is in memory (`docs/adr/ADR-003-client-side-route-guards.md`) |
| Q4 | How is Google OAuth triggered? | Full browser navigation via `googleAuthUrl()`, not Axios | Backend owns OIDC state, code exchange, and client secret |

## Edge Cases
- Multiple tabs open during sign-out → synced via `BroadcastChannel` (`src/lib/api/auth-broadcast.ts`).
- Malicious `redirectTo` query param (e.g. `//evil.com`) → rejected by internal path validation in `src/lib/schemas/auth.schema.ts`.
- Page reload while authenticated → `SessionProvider` transitions `idle` → `checking` → `authenticated` / `unauthenticated`.

## Assumptions
- Backend runs on `NEXT_PUBLIC_BACKEND_API_URL` with matching `FRONTEND_ORIGIN` and `COOKIE_PATH=/api/v1/auth`.
