# Next.js Boilerplate

Opinionated Next.js App Router starter integrated with Go Fiber backend authentication.

## Security & Auth Architecture

- **Access Token**: In-memory only via non-persisted Zustand store (`useAuthStore`).
- **Refresh Token**: Managed via `HttpOnly` secure cookies sent directly by the Go Fiber backend. JavaScript cannot access the refresh token.
- **Session Bootstrap**: On application mount, `SessionProvider` triggers `POST /api/v1/auth/refresh` using `authClient` (`withCredentials: true`) to restore the in-memory access token.
- **Single-Flight Refresh**: Concurrent `401 ACCESS_TOKEN_EXPIRED` requests are merged into a single shared refresh promise via `refreshAccessToken()`.
- **Axios Clients**: `authClient` (for auth endpoints with credentials) and `apiClient` (for business endpoints with Bearer tokens).

## Quick Start

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Quality Checks

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm docs:check
pnpm build
pnpm verify:all
```

## Documentation

- [Documentation index](docs/README.md) — Architecture, API, security, conventions, and SDD workflow (`docs/specs/`).
- [Security architecture](docs/security.md) — Trust boundaries, token/cookie rules, and mandatory security gates.
- Cross-repo contract with the backend: see [API contract](docs/api.md).
- A pre-commit hook runs `pnpm verify:fast` (lint + type-check + docs:check) automatically on commit.
- GitHub Actions CI runs lint, type-check, docs, build, and risk classification on every push/PR.
