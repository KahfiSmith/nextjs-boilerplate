# Security

Security architecture, trust boundaries, secrets rules, and mandatory gates for `nextjs-boilerplate`.
Every feature spec (`01-spec.md`), plan (`03-plan.md`), and evidence report (`05-evidence.md`) must satisfy these rules.

## Trust Boundary

```text
browser (untrusted)
  -> Next.js frontend (client components)
     -> Axios clients (src/lib/api)
        -> Go Fiber backend (NEXT_PUBLIC_BACKEND_API_URL)
```

All sensitive authorization and session persistence are owned by the backend. Client-side route guards are UX boundaries, never a substitute for backend `Protected` / `RequireRole` enforcement.

## Threat Model & Controls

| Threat | Control | Location |
|---|---|---|
| XSS access-token theft | Access token kept in memory only (`useAuthStore`), never in `localStorage` or `sessionStorage` | `src/store/auth-store.ts` |
| XSS refresh-token theft | Refresh token stays in backend `HttpOnly` cookie; JS never reads `document.cookie` | `src/lib/api/client.ts` |
| CSRF / credential leakage | `withCredentials: true` enabled only on `authClient` (scoped to `/api/v1/auth`), not `apiClient` | `src/lib/api/client.ts` |
| Open redirect on login | `redirectTo` validated against safe internal path pattern (rejects `//evil.com` or external URLs) | `src/lib/schemas/auth.schema.ts` |
| XSS via DOM injection | No `dangerouslySetInnerHTML`, `.innerHTML =`, `eval()`, `new Function()`, or string `setTimeout` | Enforced by `pnpm verify:audit` |
| Secret exposure in bundle | Secrets must **never** use `NEXT_PUBLIC_` prefix; `.env.local` is git-ignored | `.env.example`, `src/config/env.ts`, `pnpm verify:audit` |
| Token/PII leakage in logs | `no-console` ESLint rule; never log tokens, passwords, or PII | `eslint.config.mjs`, `src/lib/api/error-handler.ts` |
| Unvalidated user input | All form payloads validated with Zod schemas before API calls; types inferred from Zod | `src/lib/schemas/auth.schema.ts` |
| Sensitive fields in types | Never serialize `password_hash` or `oauth_*` fields in frontend types or component props | `src/types/auth.types.ts`, `pnpm verify:audit` |

## Secrets & Environment Variables

| Variable | Public | Default | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_BACKEND_API_URL` | yes | `http://localhost:8080` | Backend base URL; fails fast if misconfigured |

- Never commit `.env.local` or real credentials.
- Any future server-only secret must omit `NEXT_PUBLIC_` and must never be imported into client components.

## Mandatory Security Gate (Per Feature)

Before marking any feature done in `05-evidence.md`, verify:

1. **Auth & Guards:** Protected pages enforce client-side redirect guards and rely on backend-protected endpoints; no access tokens passed in component props or URLs.
2. **Input & Redirect Validation:** All user inputs use Zod schemas; redirect targets block external/protocol-relative URLs.
3. **DOM & Bundle Safety:** No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, hardcoded secrets, or `NEXT_PUBLIC_` secrets.
4. **Error & Log Safety:** Raw backend/internal errors and tokens are never logged or exposed directly.
5. **Automated checks pass:** `pnpm verify:audit` and `pnpm verify:all` exit 0.
