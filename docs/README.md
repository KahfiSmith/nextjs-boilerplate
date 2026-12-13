# Documentation

Lean, spec-driven documentation for `nextjs-boilerplate` (Next.js 16 App Router frontend).
Companion backend repository: `fiber-boilerplate` (Go Fiber v3).

## Reference Docs (Source of Truth)

- [Architecture](architecture.md) — App Router structure, layers, dependency direction, data flow.
- [ADRs](adr/README.md) — Architecture decision records.
- [API Contract](api.md) — Backend endpoints, Axios clients, response envelope, auth error codes, TanStack Query.
- [Security](security.md) — Trust boundary, in-memory token model, HttpOnly refresh cookie, secrets rules, security gates.
- [Conventions](conventions.md) — TypeScript/React/Tailwind/shadcn standards, Zod validation, error handling, Vitest testing, verification commands.

## Spec-Driven Development (`docs/specs/`)

Every non-trivial feature or behavioral change follows the 6-stage SDD workflow inside `docs/specs/<feature-slug>/` (copied from `docs/specs/_template/`):

1. `01-spec.md` — Problem, scope, acceptance criteria, UI/API contract, security requirements.
2. `02-clarify.md` — Ambiguities, edge cases, assumptions, and resolved decisions.
3. `03-plan.md` — Technical design, touched files, security mitigations, verification plan.
4. `04-tasks.md` — Ordered atomic implementation checklist.
5. **Code** — Implementation in `src/` and `*.test.ts(x)` matching the plan.
6. `05-evidence.md` — Verification outputs (`pnpm verify:all`, `pnpm test`), UI/API behavior proof, and security sign-off.

Trivial changes (typos, minor styling tweaks, single-file non-security bug fixes) may fast-track directly to **Code + Evidence** in the handoff summary.

### Implemented Specs
- [Authentication & Session Management](specs/auth/01-spec.md) — **Verified** (login, register, refresh, logout, forgot/reset password, email verification, active sessions, delete account, Google OAuth).
