# AGENTS.md — Next.js Boilerplate (Frontend)

Rules for AI agents and contributors working in `nextjs-boilerplate` (Next.js 16 App Router + React 19 + TypeScript strict).
Companion backend repo: `fiber-boilerplate` (Go Fiber v3).

## Source of Truth (Read First)
- Documentation index: `docs/README.md`
- Architecture & decisions: `docs/architecture.md`
- API contract & error codes: `docs/api.md`
- Security rules (mandatory): `docs/security.md`
- Coding, testing & verification: `docs/conventions.md`

## Spec-Driven Development Workflow (Required)
For any non-trivial feature, route/auth change, or API integration, create `docs/specs/<feature-slug>/` from `docs/specs/_template/` and follow all 6 stages in order:

1. **Spec (`01-spec.md`)** — Define problem, scope, acceptance criteria, UI/API contract, and security requirements.
2. **Clarify (`02-clarify.md`)** — Resolve ambiguities, edge cases, and assumptions. Ask the user before proceeding on high-risk or unclear requirements (security, auth, breaking contracts).
3. **Plan (`03-plan.md`)** — Design minimal file-level changes, security mitigations, and verification plan.
4. **Task (`04-tasks.md`)** — Break the plan into ordered atomic tasks.
5. **Code (`src/`, `*.test.ts(x)`)** — Implement strictly per plan & tasks while following `docs/security.md` and `docs/conventions.md`.
6. **Evidence (`05-evidence.md`)** — Record real verification outputs (`pnpm test`, `pnpm verify:all`), happy/error path proof, and security sign-off.

**Fast-track:** Trivial changes (typos, minor styling tweaks, single-file non-security bug fixes) may skip `docs/specs/` and go directly to **Code + Evidence** in the final response.

## Architecture & Boundaries
- Dependency direction: `app -> components/features -> hooks -> lib/api -> store -> types`; `providers -> lib/api | store`.
- `src/components/ui/` must remain pure (no domain logic); reuse shadcn/ui primitives and `src/app/globals.css` tokens.
- `src/lib/` must never import from `src/app/`; `src/store/` must never import from `src/hooks/`.
- External API calls go only through `src/lib/api/` (`authClient` for cookie-backed auth, `apiClient` for Bearer endpoints).
- Use `@/*` import alias consistently; infer form input types from Zod schemas (`src/lib/schemas/`).
- Do not add external dependencies or modify global build/lint config unless explicitly required.

## Security Non-Negotiables
- Access tokens live in memory only (`useAuthStore`); never persist tokens to `localStorage`/`sessionStorage` or pass them in props/URLs.
- Refresh tokens are backend-owned `HttpOnly` cookies; never read `document.cookie` or enable `withCredentials` on `apiClient`.
- Never prefix secrets with `NEXT_PUBLIC_`; never commit `.env.local` or credentials.
- Validate all user inputs with Zod and guard `redirectTo` against open redirects.
- No `dangerouslySetInnerHTML`, `.innerHTML =`, `eval()`, `new Function()`, or logging tokens/PII.

## Cross-Repo & Verification Gate
- Keep `src/lib/api/endpoints.ts` and `src/lib/api/auth-error-codes.ts` in sync with `fiber-boilerplate`.
- Run before handoff:
  - `pnpm test` (Vitest)
  - `pnpm verify:fast` (`lint`, `type-check`, `docs:check`)
  - `pnpm verify:all` (`verify` + `build` + `verify:risk` + `verify:cross-repo` + `verify:audit`)
- Update reference docs (`docs/api.md`, `docs/architecture.md`, `docs/security.md`) whenever durable system behavior changes.

## Handoff Format
Report concisely in this order:
1. Result summary
2. Files changed (including `docs/specs/<slug>/` if applicable)
3. Exact verification commands run & outcomes
4. Residual risks or unverified items
