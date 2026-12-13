# 01 — Specification: <Feature Name>

- **Status:** Draft | Clarified | Planned | In Progress | Verified
- **Owner:** <name/agent>
- **Date:** YYYY-MM-DD

## Problem & Goal
<What user/product problem are we solving and why?>

## Scope
- **In scope:**
  - ...
- **Out of scope:**
  - ...

## Acceptance Criteria
- [ ] AC-1: ...
- [ ] AC-2: ...

## Contract Impact
- **Routes / UI:** <new or changed pages under `src/app/`, components, states>
- **API / Backend (`fiber-boilerplate`):** <endpoints in `src/lib/api/endpoints.ts`, error codes, OpenAPI sync?>
- **State / Schemas:** <Zustand store, TanStack Query keys, Zod schemas>

## Security Requirements
- **Auth & Route Protection:** <public / authenticated guard; backend enforcement>
- **Input & Redirect Validation:** <Zod schema rules, safe internal `redirectTo`>
- **Data & DOM Safety:** <no tokens in localStorage/props/URLs, no `NEXT_PUBLIC_` secrets, no raw HTML injection>
