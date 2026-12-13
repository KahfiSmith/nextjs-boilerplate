# 01 — Specification: Authentication & Session Management

- **Status:** Verified (Baseline)
- **Owner:** Boilerplate Baseline
- **Date:** 2026-12-13

## Problem & Goal
Provide a production-ready client authentication and session management flow for `nextjs-boilerplate` integrated with the `fiber-boilerplate` Go Fiber backend, keeping access tokens out of browser storage while supporting full account lifecycle flows.

## Scope
- **In scope (Implemented):**
  - Email/password login (`LoginForm`) + Google OAuth redirect button (`googleAuthUrl`).
  - User registration with auto-login (`RegisterForm`).
  - Automatic session bootstrap on mount (`SessionProvider`) and single-flight refresh on `401 ACCESS_TOKEN_EXPIRED`.
  - Idempotent logout (`LogoutButton`) with cross-tab sign-out synchronization (`src/lib/api/auth-broadcast.ts`).
  - Forgot password (`/forgot-password`) and reset password (`/reset-password`).
  - Email verification and resend verification (`/verify-email`) + verified/unverified status badge on `/profile`.
  - Active sessions viewer and revocation (`SessionsManager` on `/profile`).
  - Account deletion with password confirmation (`DeleteAccountButton` on `/profile`).
  - Client-side route guards on `/login` and `/profile`.
- **Out of scope:**
  - Server-side Next.js API routes (`src/app/api/**`) or middleware-enforced auth.
  - Multi-tenant RBAC admin UI.

## Acceptance Criteria
- [x] AC-1: Users can register, log in, log out, and remain signed in across page reloads via HttpOnly refresh cookie bootstrap.
- [x] AC-2: Concurrent `401 ACCESS_TOKEN_EXPIRED` requests trigger exactly one `/api/v1/auth/refresh` call and retry once.
- [x] AC-3: Users can complete forgot-password, reset-password, verify-email, resend-verification, session revocation, account deletion, and Google OAuth flows.
- [x] AC-4: Terminal auth errors (`REFRESH_TOKEN_EXPIRED`, `REFRESH_TOKEN_REUSED`, `SESSION_REVOKED`, `ACCOUNT_DISABLED`) clear queries/session and redirect to `/login`.

## Contract Impact
- **Routes / UI:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/profile`.
- **API / Backend (`fiber-boilerplate`):** All 13 auth endpoints in `src/lib/api/endpoints.ts` + error codes in `src/lib/api/auth-error-codes.ts`.
- **State / Schemas:** `src/store/auth-store.ts`, `src/lib/schemas/auth.schema.ts`, `src/lib/api/query-keys.ts`.

## Security Requirements
- **Auth & Route Protection:** Client-side guards on `/profile` and `/login`; all data/mutations enforced by backend Bearer/cookie auth.
- **Input & Redirect Validation:** All forms validated via Zod (`src/lib/schemas/auth.schema.ts`); `redirectTo` rejects external/protocol-relative URLs.
- **Data & DOM Safety:** Access token strictly in memory (`useAuthStore`); refresh token strictly in backend HttpOnly cookie; no `NEXT_PUBLIC_` secrets, no `dangerouslySetInnerHTML`, no token logging.
