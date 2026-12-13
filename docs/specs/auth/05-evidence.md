# 05 — Evidence: Authentication & Session Management

Baseline verification recorded on 2026-12-13.

## Verification Commands
| Command | Result | Notes |
|---|---|---|
| `vitest run` (`pnpm test`) | PASS | 4 test files, 14 tests passed |
| `eslint` + `tsc --noEmit` | PASS | 0 errors |
| `node ./scripts/check-docs.mjs` (`pnpm docs:check`) | PASS | 0 errors, 0 warnings |
| `node ./scripts/harness/check-cross-repo.mjs` (`pnpm verify:cross-repo`) | PASS | FE↔BE endpoints & error codes in sync |
| `node ./scripts/harness/check-self-audit.mjs` (`pnpm verify:audit`) | PASS | 0 errors |

## Behavioral Evidence
- **Happy path:** `src/store/auth-store.test.ts`, `src/lib/api/client.test.ts` (single-flight refresh & retry), and `src/lib/schemas/auth.schema.test.ts` pass.
- **Error / edge path:** `src/lib/api/error-handler.test.ts` and `auth.schema.test.ts` (open-redirect rejection) pass.

## Security Sign-Off
- [x] No access tokens in `localStorage`, `sessionStorage`, URLs, or component props
- [x] Inputs validated with Zod; redirect paths reject external URLs
- [x] No `NEXT_PUBLIC_` secrets, `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or token logs
- [x] Protected routes enforce client guards and rely on backend authorization
- [x] Reference docs & `.env.example` synchronized

## Residual Risks / Follow-ups
- UI component/E2E tests for `/forgot-password`, `/reset-password`, `/verify-email`, and `SessionsManager` are not yet added (covered by unit tests on schemas/clients/store).
