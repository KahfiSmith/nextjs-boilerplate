# Architecture

Next.js 16 App Router frontend connected to the `fiber-boilerplate` Go Fiber backend.
The backend owns authentication sessions, HttpOnly refresh cookies, and the database; this frontend owns rendering, client-side validation, and the in-memory access token session.

## System Flow

```text
browser
  -> Next.js App Router (React 19, src/app)
     -> feature components (src/components/features)
        -> hooks (src/hooks/auth)
           -> Axios clients (src/lib/api)
              -> Zustand auth store (src/store)
                 -> Go Fiber backend (NEXT_PUBLIC_BACKEND_API_URL)
```

## Core Stack

- **Framework & UI:** Next.js 16 (App Router), React 19, TypeScript 5.9 (`strict`), Tailwind CSS v4 (`src/app/globals.css`), shadcn/ui (`src/components/ui`)
- **State & Data:** Zustand 5 (`auth-store` in-memory, `theme-store` persisted), TanStack Query 5, Axios (`authClient` & `apiClient`)
- **Forms & Validation:** React Hook Form + Zod 4 (`src/lib/schemas/auth.schema.ts`)
- **Testing & Quality:** Vitest + Testing Library + MSW (`pnpm test`), ESLint, TypeScript, verification harness (`pnpm verify:all`)

## Implemented Routes & Features

| Route | Segment | Feature Components / Hooks | Guard |
|---|---|---|---|
| `/` | `(public)` | `HomePage` (`Header` / `Footer`) | Public |
| `/login` | `(auth)` | `LoginForm`, `useLogin`, Google OAuth (`googleAuthUrl`) | Redirects to `/profile` if authenticated |
| `/register` | `(auth)` | `RegisterForm`, `useRegister` (auto-login) | Public |
| `/forgot-password` | `(auth)` | `ForgotPasswordForm`, `useForgotPassword` | Public |
| `/reset-password` | `(auth)` | `ResetPasswordForm`, `useResetPassword` | Public |
| `/verify-email` | `(auth)` | `VerifyEmailView`, `useVerifyEmail`, `useResendVerification` | Public |
| `/profile` | `(dashboard)` | `SessionsManager` (`useSessions`), `LogoutButton` (`useLogout`), `DeleteAccountButton` (`useDeleteAccount`), email verification badge | Redirects to `/login` if unauthenticated |

Additional ready capabilities: `SessionProvider` bootstrap (`/api/v1/auth/refresh`), single-flight token refresh (`src/lib/api/client.ts`), cross-tab auth sign-out sync (`src/lib/api/auth-broadcast.ts`), and `useMe` (`src/hooks/auth/use-me.ts`).

## Layers & Ownership

| Path | Responsibility |
|---|---|
| `src/app/` | Route groups (`(public)`, `(auth)`, `(dashboard)`), layouts, metadata, client-side guards |
| `src/components/common/` | Shared shell & layout components (`header.tsx`, `footer.tsx`, `error.tsx`, `loading.tsx`, `not-found.tsx`) |
| `src/components/features/` | Feature-owned UI composition (e.g. `src/components/features/auth/`) |
| `src/components/ui/` | Business-free UI primitives (`button.tsx`, `input.tsx`, `label.tsx`) |
| `src/hooks/` | Custom hooks wrapping queries/mutations (`src/hooks/auth/`) |
| `src/lib/api/` | HTTP boundary: `client.ts`, `endpoints.ts`, `auth-error-codes.ts`, `error-handler.ts`, `queries.ts`, `auth-broadcast.ts`, `generated/` |
| `src/lib/schemas/` | Zod validation schemas |
| `src/lib/utils/` | Pure utility helpers (`cn.ts`, `format-date.ts`, `format-currency.ts`) |
| `src/providers/` | Root client providers (`app-provider.tsx`, `query-provider.tsx`, `session-provider.tsx`) |
| `src/store/` | Zustand stores (`auth-store.ts`, `theme-store.ts`) |
| `src/config/` | Static config (`env.ts`, `routes.ts`, `site.ts`) |
| `src/types/` | TypeScript API and domain types (`api.types.ts`, `auth.types.ts`, `common.types.ts`) |

## Dependency Direction

```text
app -> components/features -> hooks -> lib/api -> store -> types
providers -> lib/api | store
```

- `src/components/ui/` must remain pure with zero domain logic.
- `src/lib/` must never import from `src/app/`; `src/store/` must never import from `src/hooks/`.
- External backend calls go exclusively through `src/lib/api/`.
- No database layer exists in this repo (managed by `fiber-boilerplate`); `src/app/api/**` is not used.

## Architecture Decision Records (ADRs)

Key architectural decisions are recorded in [ADRs](adr/README.md):

- [ADR-001: In-Memory Auth Session with HttpOnly Refresh Cookie](adr/ADR-001-in-memory-auth-session.md)
- [ADR-002: Single-Flight Token Refresh in the Axios Interceptor](adr/ADR-002-single-flight-refresh.md)
- [ADR-003: Client-Side Route Guards over Middleware](adr/ADR-003-client-side-route-guards.md)

## Companion Repository

- Backend architecture: [fiber-boilerplate architecture](../../../Backend/fiber-boilerplate/docs/architecture.md)
