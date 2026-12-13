# 05 — Evidence: <Feature Name>

Completed **after** implementation (`Code`) on the exact final revision.

## Verification Commands
| Command | Result | Notes |
|---|---|---|
| `pnpm test` | PASS / FAIL | |
| `pnpm verify:fast` (`lint`, `type-check`, `docs:check`) | PASS / FAIL | |
| `pnpm build` | PASS / FAIL | |
| `pnpm verify:audit` | PASS / FAIL | |
| `pnpm verify:risk` | PASS / FAIL | |
| `pnpm verify:cross-repo` | PASS / FAIL / N/A | |

## Behavioral Evidence
- **Happy path:** <test name or verified UI/API flow>
- **Error / edge path:** <validation error, 401/403 redirect, or network failure handling>

## Security Sign-Off
- [ ] No access tokens in `localStorage`, `sessionStorage`, URLs, or component props
- [ ] Inputs validated with Zod; redirect paths reject external URLs
- [ ] No `NEXT_PUBLIC_` secrets, `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or token logs
- [ ] Protected routes enforce guards and rely on backend authorization
- [ ] Reference docs & `.env.example` synchronized

## Residual Risks / Follow-ups
- <None, or list known limits/follow-ups>
