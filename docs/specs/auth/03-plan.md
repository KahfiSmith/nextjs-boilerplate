# 03 — Technical Plan: Authentication & Session Management

## Implemented Files
| Area | Paths |
|---|---|
| HTTP & Query | `src/lib/api/client.ts`, `src/lib/api/endpoints.ts`, `src/lib/api/auth-error-codes.ts`, `src/lib/api/error-handler.ts`, `src/lib/api/queries.ts`, `src/lib/api/query-keys.ts`, `src/lib/api/auth-broadcast.ts` |
| State & Providers | `src/store/auth-store.ts`, `src/providers/session-provider.tsx`, `src/providers/query-provider.tsx`, `src/providers/app-provider.tsx` |
| Schemas & Types | `src/lib/schemas/auth.schema.ts`, `src/types/auth.types.ts`, `src/types/api.types.ts` |
| Hooks | `src/hooks/auth/use-login.ts`, `src/hooks/auth/use-register.ts`, `src/hooks/auth/use-logout.ts`, `src/hooks/auth/use-forgot-password.ts`, `src/hooks/auth/use-reset-password.ts`, `src/hooks/auth/use-verify-email.ts`, `src/hooks/auth/use-resend-verification.ts`, `src/hooks/auth/use-sessions.ts`, `src/hooks/auth/use-delete-account.ts`, `src/hooks/auth/use-me.ts` |
| Feature UI | `src/components/features/auth/login-form.tsx`, `src/components/features/auth/register-form.tsx`, `src/components/features/auth/forgot-password-form.tsx`, `src/components/features/auth/reset-password-form.tsx`, `src/components/features/auth/verify-email-view.tsx`, `src/components/features/auth/sessions-manager.tsx`, `src/components/features/auth/logout-button.tsx`, `src/components/features/auth/delete-account-button.tsx` |
| Pages | `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/app/(auth)/forgot-password/page.tsx`, `src/app/(auth)/reset-password/page.tsx`, `src/app/(auth)/verify-email/page.tsx`, `src/app/(dashboard)/profile/page.tsx` |
| Tests | `src/store/auth-store.test.ts`, `src/lib/api/client.test.ts`, `src/lib/api/error-handler.test.ts`, `src/lib/schemas/auth.schema.test.ts` |

## Data & UI Flow
`Form (Zod + RHF)` → `src/hooks/auth/*` → `authClient` (cookie) or `apiClient` (Bearer + single-flight refresh) → `useAuthStore` + TanStack Query invalidation → UI state / redirect.

## Security Threat & Mitigation Check
- **Auth & Guards:** `/profile` redirects unauthenticated users to `/login`; `/login` redirects authenticated users to `/profile`.
- **Input & Open Redirect:** All inputs validated with Zod; `redirectTo` constrained to safe internal paths.
- **DOM & Secrets:** Verified by `pnpm verify:audit` (no `localStorage` tokens, no `document.cookie`, no `NEXT_PUBLIC_` secrets, no `dangerouslySetInnerHTML`).

## Verification Plan
- Automated: `pnpm test`, `pnpm verify:all` (lint, type-check, docs:check, build, risk, cross-repo, audit).
