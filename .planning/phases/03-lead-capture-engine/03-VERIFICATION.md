---
phase: 03-lead-capture-engine
verified: 2026-06-12T01:05:00Z
status: verified
score: 4/4 success criteria verified (goal achieved); 2 non-goal gaps found and resolved (commits db42ca5, REVIEW update)
overrides_applied: 0
gaps_resolved:
  note: "Both non-goal gaps closed immediately after verification — see resolution: fields below."
re_verification:
  previous_status: none
  previous_score: n/a
gaps:
  - truth: "Repo-wide TypeScript typecheck (tsc --noEmit) is green"
    status: resolved
    resolution: "Fixed in db42ca5 — annotated `(arg: unknown)` at adapters-skip.test.ts:30. `npx tsc --noEmit` now exits 0; vitest 43/43."
    reason: >
      `npx tsc --noEmit` exits 1 due to ONE implicit-any error in a TEST file added
      during the code-review-fix commit (ae136f9). This does NOT affect any Phase 3
      success criterion, runtime behavior, or deployability: `next build` succeeds
      (exit 0, all 13 pages generated incl. 6 SSG catalog pages + /privacy), and the
      full vitest suite passes 43/43. The error is confined to test tooling, but the
      project's documented secondary signal (typecheck) is red, so it must be closed
      before the phase is fully clean.
    artifacts:
      - path: "__tests__/leads/adapters-skip.test.ts"
        issue: "Line 30: `.map((arg) => ...)` — parameter 'arg' implicitly has 'any' type (TS7006) under strict mode; tsconfig include is **/*.ts so tsc checks this file."
    missing:
      - "Annotate the helper parameter type, e.g. `(arg: unknown)` in the loggedText reducer at adapters-skip.test.ts:30, then confirm `npx tsc --noEmit` exits 0."
  - truth: "Code review (03-REVIEW.md) covers all files modified in the phase"
    status: resolved
    resolution: "adapters-skip.test.ts added to REVIEW.md files_reviewed_list with a note that it was created by the CR-fix commit; its 3 tests pass and tsc is now green."
    reason: >
      REVIEW.md files_reviewed_list (24 files) omits __tests__/leads/adapters-skip.test.ts,
      which was added in the same CR-fix commit (ae136f9) it documents. Minor audit-trail
      gap — the file exists and its 3 tests pass; same root cause surfaced the typecheck
      error above (the un-reviewed file is the one with the type defect).
    artifacts:
      - path: ".planning/phases/03-lead-capture-engine/03-REVIEW.md"
        issue: "adapters-skip.test.ts not listed in files_reviewed_list despite being part of the reviewed change set."
    missing:
      - "Add adapters-skip.test.ts to REVIEW.md reviewed list (or note it as out-of-scope) for an accurate audit trail."
---

# Phase 3: Lead Capture Engine — Verification Report

**Phase Goal:** Каждый лид надёжно фиксируется во всех активных каналах одновременно (v1 — 3 канала; MAX отложен — CONTEXT D-18).
**Verified:** 2026-06-12T01:05:00Z
**Status:** verified (goal achieved; the 2 non-goal gaps below were resolved immediately — typecheck in db42ca5, audit-trail in the REVIEW.md update)
**Re-verification:** No — initial verification

---

## Verdict on Goal Achievement

**The phase goal is ACHIEVED.** All four ROADMAP success criteria are satisfied in the
codebase at the code/architecture + unit-test level appropriate for Phase 3 (live channel
delivery is the intentional deploy-time / Phase 6 verification). The lead-capture engine is
real, substantive, fully wired, and correct:

- A visitor can submit a lead (заявка: name+phone+comment) on the home `#request` section
  and request a callback (звонок: name+phone) from a floating button present on **every**
  page (single `ModalRoot` mount in the only `app/layout.tsx`).
- Both forms post to one Server Action (`submitLead`) → honeypot gate → Zod validation →
  `orchestrateLead`, which fans out to all 3 channels via `Promise.allSettled`. A single
  channel failure never loses the lead in the others (unit-proven).
- The CR-01 fix is in place and correct: a credential-less all-skip is treated as
  NON-delivery in production (returns the fallback-phone error — no silent "success"),
  while dev keeps an explicit-warn dev-sink. This directly upholds criterion 3's intent
  (no silent lead loss).
- Honeypot + Zod block spam before any channel call; HTML output is escaped (XSS-tested).

**Probe results (run by verifier, not trusted from SUMMARY):**
- `npx vitest run` → **43/43 passed** (5 files).
- `npx next build` → **exit 0**, 13 pages generated (`/`, `/catalog`, 6× `/catalog/[slug]`, `/privacy`, `/_not-found`).
- `npx tsc --noEmit` → **exit 1** at verification time (one implicit-any in a test file — the sole gap). **Resolved in db42ca5: `tsc --noEmit` now exits 0.**

The two findings are quality/hygiene issues that do not touch any success criterion, runtime
behavior, or the deploy path. They are surfaced as gaps because the documented typecheck
signal is red and an audit-trail entry is incomplete.

---

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Visitor can submit заявка (name+phone+comment); data fans out to Sheets + email + Telegram simultaneously via `Promise.allSettled`; MAX deferred; architecture extensible | ✓ VERIFIED | `app/page.tsx:36-95` (#request → `<LeadForm />`); `components/forms/LeadForm.tsx:31,127` (`useActionState(submitLead)`, name/phone/comment fields 162-235); `app/actions/submitLead.ts:43` → `lib/leads/orchestrator.ts:22-24` (`Promise.allSettled(ACTIVE_CHANNELS.map(...))`); `lib/leads/adapters/index.ts:15-19` (3 channels registered: email, telegram, sheets); MAX reserved at `.env.local.example:40-46` & `adapters/index.ts:6-7`. Live send is deploy-time per scope. |
| 2 | «Заказать звонок» button on every page, accepts name+phone | ✓ VERIFIED | `app/layout.tsx:43` mounts `<ModalRoot />` in `<body>` (only layout.tsx in repo → site-wide, incl. catalog & /privacy); `components/modal/FloatingCallButton.tsx:32` (`position: 'fixed'`); `ModalRoot.tsx:19-20` → `CallbackModal` → `CallbackForm.tsx:136` (`formType=звонок`, name+phone only, schema callback). Build confirms button JS bundled into every route. |
| 3 | One channel failing (e.g. Telegram) does not lose the lead in the other active channels | ✓ VERIFIED | `lib/leads/orchestrator.ts:22-40` (`allSettled` + `delivered:true` success rule); CR-01 logic 42-60 (prod all-skip → error w/ fallback phone, no silent success). Unit-proven: `orchestrator.test.ts:78-87` (1 reject + 2 deliver → success), `:102-116` (prod all-skip → error), `:118-127` (2 skip + 1 deliver → success). |
| 4 | Honeypot + Zod validation block spam before channel write | ✓ VERIFIED | `app/actions/submitLead.ts:25-27` (honeypot `website` checked FIRST, before parse/orchestration), `:34-40` (Zod safeParse → status:validation). Unit-proven: `orchestrator.test.ts:201-218` (honeypot → orchestrateLead NOT called), `:220-240` (bad phone → validation, no orchestration). XSS escaping tested `schema-format.test.ts:84-104`. |

**Score:** 4/4 success criteria verified — **goal achieved.**

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/leads/types.ts` | LeadPayload union, FormState, ChannelResult/Adapter contract | ✓ VERIFIED | 78 lines; discriminated unions; `ChannelResult{delivered}` contract (CR-01) at 64-66. |
| `lib/leads/schema.ts` | Zod schemas + normalizePhone (РФ+КЗ) | ✓ VERIFIED | `normalizePhone` 16-28; `phoneSchema` transform+refine 34-38; full/callback schemas; wired (z.infer-compatible types). |
| `lib/leads/format.ts` | Escaped single-source message (Telegram HTML / email text+html) | ✓ VERIFIED | `escapeHtml` 15-21; three formatters; used by email + telegram adapters. |
| `lib/leads/constants.ts` | Fallback phone single source | ✓ VERIFIED | `FALLBACK_PHONE_DISPLAY = '+7 993 290-16-11'`, E164 `+79932901611`. Consumed by orchestrator + FormError. |
| `lib/leads/orchestrator.ts` | `orchestrateLead` allSettled fan-out + CR-01 logic | ✓ VERIFIED | `Promise.allSettled` 22; delivered-only success 35-40; prod-skip→error 45-60; PII-safe logging 27-31. |
| `lib/leads/adapters/email.ts` | nodemailer SMTP, graceful skip | ✓ VERIFIED | skip→`delivered:false` 21-24; `nodemailer` installed; no payload in skip log. |
| `lib/leads/adapters/telegram.ts` | fetch api.telegram.org, graceful skip | ✓ VERIFIED | skip 17-20; throw on `!res.ok` 32-34; HTML parse_mode + escaped text. |
| `lib/leads/adapters/sheets.ts` | googleapis append, private_key `.replace`, skip | ✓ VERIFIED | `.replace(/\\n/g,'\n')` 18; skip 23-26; 9-col row D-16 order 37-47; `googleapis` installed. |
| `lib/leads/adapters/index.ts` | ACTIVE_CHANNELS registry (D-18 extensible) | ✓ VERIFIED | 3 channels 15-19; comment documents MAX add = 1 adapter + 1 line. |
| `app/actions/submitLead.ts` | 'use server' honeypot→Zod→orchestrate | ✓ VERIFIED | order correct 24-43; re-exports FormState from single source. |
| `components/forms/LeadForm.tsx` | Full form, useActionState, honeypot, consent | ✓ VERIFIED | `useActionState` 31; honeypot sr-only 132-139; consent→/privacy 288-302; FormSuccess/FormError states. |
| `components/forms/CallbackForm.tsx` | Compact name+phone, formType=звонок | ✓ VERIFIED | honeypot 126-133; `formType=звонок` 136; consent→/privacy 252-266. |
| `components/forms/CalculatorBanner.tsx` | Read-only banner, slug validated vs EQUIPMENT | ✓ VERIFIED | `EQUIPMENT.find` 32; null on invalid slug/months 33-40; hidden context fields 56-58 (D-07). |
| `components/forms/FormSuccess.tsx` | Success replaces form | ✓ VERIFIED | configurable heading/body; «Свяжемся в течение рабочего дня». |
| `components/forms/FormError.tsx` | Inline full-failure w/ fallback phone | ✓ VERIFIED | uses constants `FALLBACK_PHONE_DISPLAY`/E164; form stays available. |
| `components/modal/CallbackModal.tsx` | Native `<dialog>` showModal, focus-trap, Esc/overlay | ✓ VERIFIED | `showModal()` 32; focus on name 41-51; overlay close 54-58; key reset 148. |
| `components/modal/FloatingCallButton.tsx` | fixed sticky trigger | ✓ VERIFIED | `position:'fixed'` 32; navy (not orange) per D-17; iOS safe-area. |
| `components/modal/ModalRoot.tsx` | Client wrapper, open state, mounts button+modal | ✓ VERIFIED | `useState` 15; renders button+modal 17-22. |
| `app/layout.tsx` | Mount ModalRoot on every page | ✓ VERIFIED | `<ModalRoot />` 43 in only layout.tsx. |
| `app/page.tsx` | #request section with LeadForm | ✓ VERIFIED | `id="request"` 37, `<LeadForm />` 85. |
| `app/privacy/page.tsx` | 152-ФЗ policy, 12 sections, placeholders, unique meta, no payments | ✓ VERIFIED | 12 numbered sections; `[НАЗВАНИЕ КОМПАНИИ]/[ИНН]/[EMAIL]/[ТЕЛЕФОН]` intact; `generateMetadata` 16-21; no payment-systems section. |
| `.env.local.example` | 3 channels + reserved MAX | ✓ VERIFIED | Telegram/Sheets/Email blocks + commented MAX 40-46. |
| `vitest.config.ts` / `package.json` | test runner | ✓ VERIFIED | vitest 4.1.8; `npm test` runs; 43 tests pass. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| LeadForm.tsx | submitLead.ts | `useActionState(submitLead, ...)` | ✓ WIRED | LeadForm.tsx:31 |
| CallbackForm.tsx | submitLead.ts | `useActionState(submitLead, ...)` + hidden formType=звонок | ✓ WIRED | CallbackForm.tsx:34,136 |
| submitLead.ts | orchestrator.ts | `orchestrateLead(parsed.data)` after Zod parse | ✓ WIRED | submitLead.ts:43 |
| orchestrator.ts | adapters/index.ts | `ACTIVE_CHANNELS` → `Promise.allSettled` | ✓ WIRED | orchestrator.ts:22-23 |
| sheets.ts | GOOGLE_PRIVATE_KEY | `.replace(/\\n/g,'\n')` before GoogleAuth | ✓ WIRED | sheets.ts:18 |
| CalculatorBanner.tsx | data/equipment.ts | `EQUIPMENT.find` by slug (T-02-06) | ✓ WIRED | CalculatorBanner.tsx:32 |
| app/page.tsx | LeadForm.tsx | render in #request | ✓ WIRED | page.tsx:85 |
| app/layout.tsx | ModalRoot.tsx | `<ModalRoot />` in body | ✓ WIRED | layout.tsx:43 |
| ModalRoot.tsx | CallbackModal.tsx | isOpen/onClose | ✓ WIRED | ModalRoot.tsx:20 |
| LeadForm/CallbackForm | /privacy | consent href=/privacy | ✓ WIRED | LeadForm.tsx:289, CallbackForm.tsx:253; /privacy builds. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| LeadForm / CallbackForm | `state` (FormState) | `useActionState(submitLead)` → real Server Action → orchestrator (real channels at deploy) | Yes (mechanism); live creds at deploy | ✓ FLOWING (state-render real; channel send is deploy-time by design) |
| CalculatorBanner | `data` (item, months) | `URLSearchParams` validated vs `EQUIPMENT` | Yes — real equipment record, not raw query | ✓ FLOWING |
| orchestrateLead | `results` | `Promise.allSettled(ACTIVE_CHANNELS.map(send))` | Yes — real adapter calls; delivered flag drives outcome | ✓ FLOWING |

Note: the only "empty placeholder" is the right-hand trust column in `app/page.tsx:88-92`
(`aria-hidden`), which is an **approved Phase 4 deferral** (STATE.md), not a hollow prop in
the lead path.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Unit suite (engine + Server Action + adapters) | `npx vitest run` | 5 files, 43 tests passed | ✓ PASS |
| Production build / all routes generate | `npx next build` | exit 0; 13 pages (incl. 6 SSG catalog + /privacy) | ✓ PASS |
| Module exports (orchestrator) | imported by tests using real `orchestrateLead` | resolves & runs | ✓ PASS |
| Repo-wide typecheck | `npx tsc --noEmit` | exit 1 — 1 implicit-any in adapters-skip.test.ts:30 | ✗ FAIL (test-only; see gap) |

### Probe Execution

| Probe | Command | Result | Status |
|-------|---------|--------|--------|
| Vitest lead suite | `npx vitest run` | Test Files 5 passed; Tests 43 passed (1.07s) | PASS |
| Next production build | `npx next build` | Compiled + types + 13 static pages, exit 0 | PASS |
| TypeScript project check | `npx tsc --noEmit` | `__tests__/leads/adapters-skip.test.ts(30,11): TS7006 'arg' implicitly any`, exit 1 | FAILED (non-goal; test tooling only) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| LEAD-01 | 03-01, 03-03, 03-05 | Visitor submits заявка — name+phone required, comment optional | ✓ SATISFIED | LeadForm + leadSchemaFull (required name/phone, optional comment); #request section. |
| LEAD-02 | 03-01, 03-04, 03-05 | Visitor requests callback — name+phone | ✓ SATISFIED | CallbackForm + leadSchemaCallback; floating button site-wide. |
| LEAD-03 | 03-02 | Each lead saved to Sheets + email + Telegram via allSettled (one channel down ≠ lost) | ✓ SATISFIED (deploy-time live confirm) | orchestrator allSettled + 3 adapters; partial/full-failure unit-proven. Live send = Phase 6. |
| LEAD-04 | 03-01, 03-02, 03-03 | Spam protection — honeypot + server Zod | ✓ SATISFIED | honeypot-first gate in submitLead; Zod safeParse; escapeHtml; unit-proven. |

No orphaned requirements: REQUIREMENTS.md maps exactly LEAD-01..04 to Phase 3, all claimed by plans and verified.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `__tests__/leads/adapters-skip.test.ts` | 30 | Implicit `any` parameter (`arg`) — TS7006 | ⚠️ Warning | Breaks `tsc --noEmit` (repo typecheck red). No runtime/build/criterion impact. See gap #1. |
| `lib/leads/types.ts` | 24 | grep matched `XXX` inside `+7XXXXXXXXXX` phone-format comment | ℹ️ Info | False positive — not a debt marker. |
| `app/page.tsx` | 88-92 | Empty `aria-hidden` trust column | ℹ️ Info | Approved Phase 4 deferral (STATE.md), not a stub in lead path. |

No TBD/FIXME/HACK/PLACEHOLDER debt markers in source. No stub returns in the lead path
(adapters return real `delivered` results; graceful skip is intentional + tested). No PII
logged (orchestrator logs only `r.reason`; skip branches log marker-only — unit-asserted).

### Human Verification Required

None required for goal sign-off at the Phase 3 boundary. Live-channel confirmation (a real
Telegram message / email / Sheets row using production credentials) is the explicitly-scoped
**Phase 6 deploy-time** verification and is out of scope here per the phase contract.

### Deferred Items (addressed in later phases — not Phase-3 gaps)

| # | Item | Addressed In | Evidence |
|---|------|--------------|----------|
| 1 | Live channel delivery confirmation on real Telegram/email/Sheets | Phase 6 (SEO & Deployment) | No prod creds in dev; adapters graceful-skip by design; delivery mechanism unit-tested. ROADMAP Phase 6 = домен/HTTPS/Docker deploy. |
| 2 | Home trust column + section order / visual polish | Phase 4 (Trust & Content) + Phase 5 (Design Polish) | Approved decision in STATE.md; `page.tsx:88-92` placeholder column reserved; ROADMAP Phase 4 SC-1 (block преимуществ), Phase 5 (visual hierarchy). |

### Gaps Summary

The phase goal is **achieved** — all 4 success criteria and all 4 requirements are met, the
engine is correct and complete, and `next build` + 43 unit tests pass. Two non-goal gaps
remain, sharing one root cause (a test file added in the CR-fix commit ae136f9):

1. **Repo-wide typecheck is red (WARNING).** `npx tsc --noEmit` fails on a single
   implicit-`any` parameter in `__tests__/leads/adapters-skip.test.ts:30`. It does not affect
   runtime, the production build, or any success criterion, but the documented typecheck
   secondary signal is red. One-line fix: annotate `(arg: unknown)`.

2. **Audit trail incomplete (WARNING).** `03-REVIEW.md` omits `adapters-skip.test.ts` from its
   reviewed-files list though it belongs to the change set it documents — and it is precisely
   the file carrying the type defect, so the omission likely let the error through.

Recommendation: close gap #1 (trivial) and update the review list (gap #2) before marking the
phase fully clean. Neither blocks progression on goal grounds, but both should be resolved for
green CI hygiene.

---

_Verified: 2026-06-12T01:05:00Z_
_Verifier: Claude (gsd-verifier)_
