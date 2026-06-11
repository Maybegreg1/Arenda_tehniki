---
phase: 03-lead-capture-engine
plan: "01"
subsystem: api
tags: [zod, nodemailer, googleapis, vitest, typescript, validation, phone-normalization]

requires:
  - phase: 02-catalog-calculator
    provides: data/equipment.ts contracts (LeadPayload equipment field is a slug from EQUIPMENT)

provides:
  - LeadPayload union type (LeadPayloadFull | LeadPayloadCallback) in lib/leads/types.ts
  - FormState discriminated union (idle/success/error/validation) in lib/leads/types.ts
  - normalizePhone + leadSchemaFull + leadSchemaCallback in lib/leads/schema.ts
  - escapeHtml + formatLeadMessage + formatLeadText + formatLeadHtml in lib/leads/format.ts
  - Wave-1 smoke test for D-08 phone normalization (4 formats)
  - vitest test runner with @ alias, npm test script
  - .env.local.example with 3 active channel placeholders + reserved MAX seam

affects:
  - 03-02 (fan-out adapters — consumes LeadPayload, schema, format, .env.local.example)
  - 03-03 (Server Action — consumes FormState, schema, orchestrateLead)
  - 03-04 (UI forms — consumes LeadPayload, FormState via useActionState)
  - 03-05 (privacy page — independent)

tech-stack:
  added:
    - zod@4.4.3 (Zod v4, no separate @types)
    - googleapis@173.0.0 (Google Sheets adapter — Wave 2)
    - nodemailer@8.0.11 (SMTP email adapter — Wave 2)
    - "@types/nodemailer@8.0.1" (DefinitelyTyped)
    - vitest@4.1.8 (test runner)
  patterns:
    - "LeadPayload discriminated union by formType literal"
    - "FormState discriminated union by status literal — single source of truth"
    - "normalizePhone: strip non-digits, handle 8/+7/7 prefix 11-digit and 10-digit"
    - "escapeHtml: & < > quote → HTML entities before message composition (T-03-02)"
    - "Zod .min(1, emptyMsg).min(2, shortMsg) for two-level field validation"

key-files:
  created:
    - lib/leads/types.ts
    - lib/leads/schema.ts
    - lib/leads/format.ts
    - __tests__/leads/normalize-phone.smoke.test.ts
    - __tests__/leads/schema-format.test.ts
    - vitest.config.ts
    - .env.local.example
  modified:
    - package.json (scripts, dependencies)
    - .gitignore (!.env.local.example negation added)

key-decisions:
  - "nodemailer (SMTP) chosen over resend — customer has SMTP access (D-14), no external service needed"
  - "vitest --passWithNoTests flag added — exits 0 with no test files before Task 6 smoke test is added"
  - "FormState defined in lib/leads/types.ts (not app/actions/submitLead.ts) — single source, reexported in Wave 2"
  - "Zod double .min() pattern for empty-vs-short validation: .min(1,'Укажите имя').min(2,'Имя должно содержать не менее 2 символов')"
  - "@maxhub/max-bot-api NOT installed — MAX deferred D-18; reserved as commented seam in .env.local.example"
  - ".env.local.example added to !.gitignore negation — .env* ignores secrets, example template is safe to commit"

patterns-established:
  - "Pattern: lib/leads/ — pure TypeScript utilities without 'use client'/'use server' directives"
  - "Pattern: escapeHtml applied in formatLeadMessage + formatLeadHtml (not formatLeadText) for channel-specific safety"
  - "Pattern: vitest.config.ts with resolve.alias '@' → project root matches tsconfig @/* path"

requirements-completed: [LEAD-01, LEAD-02, LEAD-03, LEAD-04]

duration: 25min
completed: "2026-06-11"
---

# Phase 3 Plan 01: Lead Contracts Summary

**Zod v4 phone normalization (D-08), LeadPayload/FormState TypeScript contracts, escapeHtml formatter, vitest runner, and .env.local.example with 3-channel graceful-skip architecture laid as Wave 1 foundation**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-06-11T19:20:00Z
- **Completed:** 2026-06-11T19:45:00Z
- **Tasks:** 6 completed (Tasks 1–6)
- **Files modified:** 9 (7 created, 2 modified)

## Accomplishments

- Installed runtime deps (zod, googleapis, nodemailer) and dev deps (vitest, @types/nodemailer) after package legitimacy human-gate
- Established TypeScript contracts: LeadPayload union, FormType, FormState discriminated union — single source of truth for all downstream waves
- Implemented normalizePhone with Zod v4 schema: 8/+7/10-digit → +7XXXXXXXXXX, exact UI-SPEC error messages verbatim
- Created escapeHtml + 3 formatters (Telegram HTML, plain text, email HTML) protecting against HTML injection (T-03-02)
- Created .env.local.example with 3 active channels + commented MAX seam (D-18); .gitignore updated to commit the example
- Wave-1 smoke test: 4 D-08 phone formats covered; npm test exits 0 (14 tests pass)

## Task Commits

Each task was committed atomically:

1. **Task 1: Package legitimacy gate — install deps** - `9c2498d` (chore)
2. **Task 2: Vitest test runner + npm test script** - `a07b106` (chore)
3. **Task 3: Lead types and FormState contract** - `f899aaf` (feat)
4. **Task 4: RED — schema-format failing tests** - `1179de5` (test)
4. **Task 4: GREEN — Zod schemas + formatter implementation** - `dda4efd` (feat)
5. **Task 5: .env.local.example + .gitignore** - `0a0aa39` (chore)
6. **Task 6: Wave-1 smoke test normalizePhone** - `af0d88c` (test)

## Files Created/Modified

- `lib/leads/types.ts` — LeadPayloadFull, LeadPayloadCallback, LeadPayload, FormType, FormState
- `lib/leads/schema.ts` — normalizePhone, phoneSchema, leadSchemaFull, leadSchemaCallback (Zod v4)
- `lib/leads/format.ts` — escapeHtml, formatLeadMessage, formatLeadText, formatLeadHtml
- `__tests__/leads/normalize-phone.smoke.test.ts` — Wave-1 smoke: 4 D-08 phone format tests
- `__tests__/leads/schema-format.test.ts` — TDD tests for schema + formatter behavior
- `vitest.config.ts` — test runner config: environment=node, alias @→project root
- `.env.local.example` — 3 active channels + reserved MAX seam with documentation
- `package.json` — added zod/googleapis/nodemailer deps, vitest devDep, test scripts
- `.gitignore` — added `!.env.local.example` negation rule

## Decisions Made

- **nodemailer over resend:** Customer has SMTP access (D-14), no external service dependency needed
- **FormState in types.ts, not submitLead.ts:** Decouples type from implementation; Server Action re-exports in Wave 2
- **vitest --passWithNoTests:** Prevents exit 1 before first test file added (vitest behavior with 0 test files)
- **Zod .min(1).min(2) pattern:** Generates distinct messages for empty vs too-short name fields (UI-SPEC exact match)
- **MAX NOT installed:** D-18 deferred; only commented seam in .env.local.example

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Added `--passWithNoTests` to vitest run**
- **Found during:** Task 2 (vitest test runner setup)
- **Issue:** `vitest run` exits with code 1 when no test files are found. Plan stated "vitest run завершается 0" with 0 tests, but default vitest behavior exits 1 with "No test files found"
- **Fix:** Changed test script to `vitest run --passWithNoTests` so it exits 0 when no tests exist, and fails when tests fail
- **Files modified:** package.json
- **Verification:** `npm test` exits 0 before Task 6 smoke test is added
- **Committed in:** a07b106 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Minor adjustment to test script flag. All plan goals achieved. No scope change.

## Issues Encountered

None — all tasks completed successfully.

## User Setup Required

None — no external service configuration required for this plan. .env.local.example documents what keys to fill in at deploy time (Phase 5).

## Next Phase Readiness

- Wave 1 contracts complete: LeadPayload, FormState, normalizePhone, escapeHtml, formatters
- Ready for Plan 02 (03-02): fan-out adapters (email.ts, telegram.ts, sheets.ts) and orchestrator.ts consuming these contracts
- Test runner ready: Wave 2 can add unit tests for orchestrator logic
- .env.local.example template ready; dev-sink pattern documented in RESEARCH for each adapter

---
*Phase: 03-lead-capture-engine*
*Completed: 2026-06-11*

## Self-Check: PASSED

Files verified:
- [x] lib/leads/types.ts — exists
- [x] lib/leads/schema.ts — exists
- [x] lib/leads/format.ts — exists
- [x] __tests__/leads/normalize-phone.smoke.test.ts — exists
- [x] __tests__/leads/schema-format.test.ts — exists
- [x] vitest.config.ts — exists
- [x] .env.local.example — exists

Commits verified in git log:
- [x] 9c2498d — chore(03-01): install runtime deps
- [x] a07b106 — chore(03-01): add vitest test runner
- [x] f899aaf — feat(03-01): add lead payload types
- [x] 1179de5 — test(03-01): add failing RED tests
- [x] dda4efd — feat(03-01): implement Zod schemas
- [x] 0a0aa39 — chore(03-01): add .env.local.example
- [x] af0d88c — test(03-01): add Wave-1 smoke test

Acceptance criteria verified:
- [x] npm test exits 0 (14 tests pass)
- [x] npx tsc --noEmit exits 0
- [x] normalizePhone exported from lib/leads/schema.ts
- [x] leadSchemaFull, leadSchemaCallback exported
- [x] formatLeadMessage, formatLeadText, formatLeadHtml, escapeHtml exported
- [x] LeadPayload, FormType, FormState exported from lib/leads/types.ts
- [x] .env.local.example has all 10 required keys
- [x] .gitignore has .env.*local pattern
