# 03 — Technical Plan: <Feature Name>

Design the minimal, clean implementation based on `01-spec.md` and `02-clarify.md`.

## Files to Create / Modify
| Action | Path | Purpose |
|---|---|---|
| Create | `src/components/features/<feature>/...` | ... |
| Create | `src/hooks/<feature>/...` | ... |
| Modify | `src/lib/api/endpoints.ts` | ... |

## Data & UI Flow
<Short flow: User action -> Zod form -> hook -> authClient/apiClient -> store/query -> UI state/redirect>

## Security Threat & Mitigation Check
- **Auth & Guards:** <client guard + backend Bearer/cookie contract>
- **Input & Open Redirect:** <Zod schema + internal path validation>
- **DOM & Secrets:** <no `dangerouslySetInnerHTML`, no `NEXT_PUBLIC_` secrets, no token logging>

## Verification Plan
- Automated tests to add: <Vitest `*.test.ts(x)` cases covering happy, validation/error, and auth paths>
- Commands: `pnpm test && pnpm verify:all`
- Reference docs to sync: <`docs/api.md`, `docs/architecture.md`, `docs/security.md`>
