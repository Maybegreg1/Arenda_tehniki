---
phase: 03-lead-capture-engine
plan: "02"
subsystem: api
tags: [nodemailer, googleapis, telegram, server-action, zod, vitest, promise-allsettled]

requires:
  - phase: 03-lead-capture-engine
    plan: "01"
    provides: "LeadPayload, FormState, leadSchemaFull/Callback, normalizePhone, formatLeadMessage/Text/Html from Wave 1"

provides:
  - "sendEmail, sendTelegram, appendSheets — three channel adapters with graceful skip"
  - "ACTIVE_CHANNELS registry (ReadonlyArray) in lib/leads/adapters/index.ts"
  - "orchestrateLead(payload) — Promise.allSettled fan-out with D-04/D-05 semantics"
  - "submitLead('use server') — honeypot-first + Zod + orchestration"
  - "Unit tests: partial failure, full failure, honeypot gate, phone normalization (37 total)"

affects:
  - "03-03 (LeadForm/CallbackForm — consume submitLead Server Action)"
  - "03-04 (CallbackModal — submit via same Server Action)"
  - "03-05 (privacy page — no direct dep)"
  - "Phase 5 (deploy — env vars for real channel creds)"

tech-stack:
  added: []
  patterns:
    - "Promise.allSettled fan-out: success = any fulfilled (not all); full failure = phone fallback"
    - "Graceful skip pattern: absent env creds → console.log('[dev-sink:channel]', payload); return"
    - "Server Action ordering: 'use server' → honeypot check → schema select → safeParse → orchestrate"
    - "vi.hoisted + vi.spyOn pattern for testing Server Actions without full module mock"
    - "Private key newline fix: GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\\n') before GoogleAuth"

key-files:
  created:
    - lib/leads/adapters/email.ts
    - lib/leads/adapters/telegram.ts
    - lib/leads/adapters/sheets.ts
    - lib/leads/adapters/index.ts
    - lib/leads/orchestrator.ts
    - app/actions/submitLead.ts
    - __tests__/leads/orchestrator.test.ts
    - __tests__/leads/schema.test.ts
  modified: []

key-decisions:
  - "FormState imported from lib/leads/types (not from submitLead) — avoids circular dependency between orchestrator and Server Action"
  - "vi.spyOn on real orchestrateLead module (not vi.mock) for submitLead tests — allows orchestrateLead tests in same file to use real implementation"
  - "sheets.ts row uses conditional on payload.formType for optional fields — callback payload lacks comment/equipment/months/estimatedCost, columns filled with empty string"
  - "MAX channel not implemented in ACTIVE_CHANNELS (D-18) — clean seam for future addition without touching orchestrator"

requirements-completed: [LEAD-03, LEAD-04]

duration: 9min
completed: 2026-06-11
---

# Phase 03 Plan 02: Channel Fan-out Engine Summary

**Promise.allSettled fan-out across email/Telegram/Sheets via `submitLead` Server Action with honeypot-first guard, Zod validation, and graceful skip for missing credentials**

## Performance

- **Duration:** 9 min
- **Started:** 2026-06-11T19:44:59Z
- **Completed:** 2026-06-11T19:54:07Z
- **Tasks:** 3
- **Files modified:** 8 created, 0 modified

## Accomplishments

- Three channel adapters (email/telegram/sheets) with graceful skip + dev-sink when creds absent (D-13/D-15); `ACTIVE_CHANNELS` registry is the single extension point (D-18)
- `orchestrateLead` orchestrates via `Promise.allSettled`: partial failure keeps other channels, full failure surfaces phone fallback `+7 993 290 1611` (D-04/D-05); PII never logged (T-03-05)
- `submitLead` Server Action with strict ordering: `'use server'` → honeypot check → Zod schema select → safeParse → orchestrate; invalid phone returns `status:validation` before any channel call (LEAD-04, D-08/D-09)
- 23 new unit tests (37 total), all green: partial/full failure semantics, honeypot gate, phone normalization for 5+ input formats

## Task Commits

1. **Task 1: Channel adapters + ACTIVE_CHANNELS registry** - `3ffcf06` (feat)
2. **Task 2: Orchestrator + submitLead Server Action** - `6447726` (feat)
3. **Task 3: Unit tests for fan-out and validation** - `8d6d880` (test)

## Files Created/Modified

- `lib/leads/adapters/telegram.ts` - fetch POST to api.telegram.org, graceful skip, HTML parse_mode
- `lib/leads/adapters/sheets.ts` - googleapis v4 append, private_key .replace fix, 9-col D-16 row
- `lib/leads/adapters/email.ts` - nodemailer SMTP transporter, graceful skip (D-14)
- `lib/leads/adapters/index.ts` - ACTIVE_CHANNELS = [sendEmail, sendTelegram, appendSheets]; MAX reserved comment (D-18)
- `lib/leads/orchestrator.ts` - Promise.allSettled fan-out, D-04/D-05 semantics, PII-safe console.error
- `app/actions/submitLead.ts` - 'use server', honeypot-first, Zod schema select, delegates to orchestrateLead
- `__tests__/leads/orchestrator.test.ts` - 9 tests: all channels, partial/full failure, PII guard, honeypot, validation, delegation
- `__tests__/leads/schema.test.ts` - 14 tests: normalizePhone (5 formats), leadSchemaFull/Callback full coverage

## Decisions Made

- `FormState` is imported from `@/lib/leads/types` in both orchestrator and submitLead to avoid a circular dependency (orchestrator → submitLead → orchestrator). The Server Action re-exports it via `export type { FormState } from '@/lib/leads/types'` for consumer convenience.
- Used `vi.spyOn(orchestratorModule, 'orchestrateLead')` instead of `vi.mock('@/lib/leads/orchestrator')` in the test file — this allows the same file to test the real `orchestrateLead` implementation (via mocked adapters) while also testing `submitLead`'s delegation behavior.
- `sheets.ts` row handles `LeadPayloadCallback` (which lacks optional fields) by checking `payload.formType === 'заявка'` before accessing those fields and filling with `''` — necessary because TypeScript's union type narrows correctly and the columns must always be 9.

## Deviations from Plan

**1. [Rule 1 - Bug] Fixed vi.fn type signature for vitest 4**
- **Found during:** Task 3 (unit tests — TypeScript check)
- **Issue:** `vi.fn<[unknown], Promise<void>>()` is vitest 3 syntax; vitest 4 uses `vi.fn<() => Promise<void>>()`
- **Fix:** Changed type argument to single function signature form
- **Files modified:** `__tests__/leads/orchestrator.test.ts`
- **Verification:** `npx tsc --noEmit` clean
- **Committed in:** `8d6d880`

**2. [Rule 1 - Bug] Fixed vi.mock hoisting — used vi.hoisted + vi.spyOn split**
- **Found during:** Task 3 (first test run)
- **Issue:** `vi.mock('@/lib/leads/orchestrator')` mocked orchestrateLead for the entire file including the orchestrateLead describe block, so those tests received `undefined` instead of real results
- **Fix:** Only mock `@/lib/leads/adapters` (for channel control in orchestrateLead tests); use `vi.spyOn` on the real orchestrator module for submitLead tests
- **Files modified:** `__tests__/leads/orchestrator.test.ts`
- **Verification:** All 37 tests pass
- **Committed in:** `8d6d880`

---

**Total deviations:** 2 auto-fixed (both Rule 1 — bugs in test infrastructure, not in production code)
**Impact:** No scope creep. Both fixes were necessary for test correctness; production code was correct on first write.

## Issues Encountered

None — production code (adapters, orchestrator, Server Action) was correct on first implementation. Test infrastructure required two fixes related to vitest 4 API changes and mock hoisting semantics.

## User Setup Required

**External services require manual configuration.** See [03-USER-SETUP.md](./03-USER-SETUP.md) for:

- `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (BotFather → /newbot)
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SPREADSHEET_ID` (Cloud Console service account)
- `EMAIL_SMTP_HOST/PORT/USER/PASS/FROM/TO` (customer SMTP, D-14)

Without credentials all channels graceful-skip (dev-sink) — form still succeeds. Real creds added in Phase 5 deploy.

## Known Stubs

None — no stub data or placeholders in production code. Channel adapters fully functional pending real credentials.

## Threat Flags

No new surface beyond what was in the plan's threat model. All T-03-xx mitigations implemented as specified.

## Next Phase Readiness

- `submitLead` Server Action ready for `useActionState` binding in LeadForm (plan 03-03)
- `FormState` type exported from both `@/lib/leads/types` and `@/app/actions/submitLead` for consumer convenience
- `ACTIVE_CHANNELS` registry has clean MAX seam (D-18) — plan 03-04 or later can add without touching orchestrator

## Self-Check

Files exist:
- `lib/leads/adapters/email.ts` — FOUND
- `lib/leads/adapters/telegram.ts` — FOUND
- `lib/leads/adapters/sheets.ts` — FOUND
- `lib/leads/adapters/index.ts` — FOUND
- `lib/leads/orchestrator.ts` — FOUND
- `app/actions/submitLead.ts` — FOUND
- `__tests__/leads/orchestrator.test.ts` — FOUND
- `__tests__/leads/schema.test.ts` — FOUND

Commits exist: `3ffcf06`, `6447726`, `8d6d880` — FOUND

npm test: 37 passed (0 failed)
npx tsc --noEmit: PASS (no errors)

## Self-Check: PASSED

---
*Phase: 03-lead-capture-engine*
*Completed: 2026-06-11*
