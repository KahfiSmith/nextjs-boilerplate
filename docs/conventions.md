# Conventions & Development

## TypeScript & React Standards

- **Strict TypeScript** (`tsconfig.json`): `strict: true`, avoid `any`, never use `@ts-ignore` (use `@ts-expect-error` with justification if unavoidable).
- **Components:** Server Components by default; add `"use client"` only when hooks, browser APIs, or state are required. Keep `src/components/ui/` free of domain logic.
- **Imports:** Always use `@/*` alias (`./src/*`). Use barrel `index.ts` exports for public surfaces (`src/types`, `src/store`, `src/hooks/auth`, `src/lib/utils`, `src/components/ui`, `src/components/common`); import `src/config/*` by path.
- **Styling:** Tailwind CSS v4 tokens in `src/app/globals.css`; reuse `src/components/ui` primitives; keep layouts responsive and accessible.
- **Naming:**
  - Files & folders: `kebab-case` (`login-form.tsx`, `use-login.ts`, `auth-store.ts`).
  - React components: `PascalCase` (`LoginForm`, `SessionProvider`).
  - Variables/functions: `camelCase`; exported constant maps: `UPPER_SNAKE_CASE` (`ROUTES`, `API_ENDPOINTS`, `AUTH_ERROR_CODES`, `QUERY_KEYS`).
  - Prefer named exports.

## Validation & Error Handling

- Define form & payload schemas with Zod 4 in `src/lib/schemas/` and infer TypeScript input types directly (`z.infer<typeof ...>` — no duplicate manual interfaces).
- Wire forms with `react-hook-form` + `@hookform/resolvers/zod`; disable submit buttons while `isPending`.
- Centralize error parsing in `src/lib/api/error-handler.ts` and query/auth error handling in `src/lib/api/queries.ts`.
- Surface field validation errors inline; show safe user-friendly toasts for network/5xx/rate-limit errors. Never log tokens or PII.

## Testing (Vitest)

- Unit and integration tests use Vitest + Testing Library + MSW (`vitest.config.ts`, `src/test/setup.ts`).
- Co-locate tests beside source files (`*.test.ts` / `*.test.tsx`, e.g. `src/lib/api/client.test.ts`, `src/lib/schemas/auth.schema.test.ts`, `src/store/auth-store.test.ts`).
- Cover happy paths, validation/error paths, and auth/security edge cases.

## Setup & Verification Commands

```bash
# Local dev
pnpm install
cp .env.example .env.local
pnpm dev

# Quality & verification harness
pnpm lint              # ESLint
pnpm type-check        # tsc --noEmit
pnpm test              # Vitest unit/integration tests
pnpm docs:check        # Validate docs links, src paths, endpoints, and SDD template
pnpm verify:fast       # lint + type-check + docs:check
pnpm verify            # verify:fast + next build
pnpm verify:audit      # Automated architecture, hygiene, and security checks
pnpm verify:risk       # Classify change risk
pnpm verify:cross-repo # Verify FE↔BE endpoints, error codes, and cross-repo doc links
pnpm verify:all        # Full completion gate (verify + risk + cross-repo + audit)
```
