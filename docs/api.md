# API Contract

Frontend HTTP integration with `fiber-boilerplate` (`NEXT_PUBLIC_BACKEND_API_URL`, default `http://localhost:8080`).
All endpoint constants live in `src/lib/api/endpoints.ts` and are validated against this file by `pnpm docs:check` and against the backend by `pnpm verify:cross-repo`.

## Axios Clients (`src/lib/api/client.ts`)

- `authClient` (`withCredentials: true`) — Used for cookie-backed auth endpoints (login, refresh, logout, password/email flows).
- `apiClient` (Bearer `Authorization` header) — Used for protected/business endpoints; unwraps `ApiResponse<T>` to `response.data.data` and runs single-flight refresh on `401 ACCESS_TOKEN_EXPIRED`.
- OpenAPI types can be regenerated from the backend spec via `pnpm api:generate` and checked via `pnpm api:check`.

## Endpoints

| Method | Path | Client | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | `authClient` | Authenticate user credentials |
| `POST` | `/api/v1/auth/register` | `apiClient` | Register a new user account |
| `POST` | `/api/v1/auth/refresh` | `authClient` | Rotate refresh cookie & restore access token |
| `POST` | `/api/v1/auth/logout` | `authClient` | Revoke session family & clear cookie |
| `POST` | `/api/v1/auth/forgot-password` | `authClient` | Request password reset token |
| `POST` | `/api/v1/auth/reset-password` | `authClient` | Reset password with token |
| `POST` | `/api/v1/auth/verify-email` | `authClient` | Verify email address |
| `POST` | `/api/v1/auth/resend-verification` | `authClient` | Resend email verification token |
| `GET` / `DELETE` | `/api/v1/auth/sessions` | `apiClient` | List active sessions / revoke other sessions |
| `DELETE` | `/api/v1/auth/account` | `apiClient` | Delete user account (password confirmation) |
| `GET` | `/api/v1/auth/me` | `apiClient` | Fetch current user profile |
| `GET` | `/api/v1/auth/google` | browser nav | Start Google OAuth via `googleAuthUrl()` |
| `GET` | `/api/v1/auth/google/callback` | browser nav | Backend OAuth callback (redirects to app) |

## Response Envelope & Error Codes

Response type `ApiResponse<T>` is defined in `src/types/api.types.ts`:

```ts
interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  code?: string;
  error?: unknown;
}
```

Auth error codes are centralized in `src/lib/api/auth-error-codes.ts` and synchronized with the backend:
`ACCESS_TOKEN_EXPIRED`, `ACCESS_TOKEN_INVALID`, `ACCESS_TOKEN_MISSING`, `REFRESH_TOKEN_EXPIRED`, `REFRESH_TOKEN_INVALID`, `REFRESH_TOKEN_MISSING`, `REFRESH_TOKEN_REUSED`, `SESSION_REVOKED`, `INVALID_CREDENTIALS`, `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, plus defensive `ACCOUNT_DISABLED`.

Terminal auth errors (`REFRESH_TOKEN_EXPIRED`, `REFRESH_TOKEN_REUSED`, `SESSION_REVOKED`, `ACCOUNT_DISABLED`) are handled by `handleQueryError` (`src/lib/api/queries.ts`) to clear queries, reset the auth store, broadcast sign-out across tabs (`src/lib/api/auth-broadcast.ts`), and redirect to `/login`.

## Cross-Repo Sync

- Backend API contract: [fiber-boilerplate API contract](../../../Backend/fiber-boilerplate/docs/api.md)
- Run `pnpm verify:cross-repo` after any endpoint or error-code change.
