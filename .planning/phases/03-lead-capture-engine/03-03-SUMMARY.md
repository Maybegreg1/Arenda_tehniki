---
phase: 03-lead-capture-engine
plan: "03"
subsystem: ui
tags: [react, next.js, useActionState, tailwind, forms, lead-capture]

# Dependency graph
requires:
  - phase: 03-lead-capture-engine
    provides: submitLead Server Action, FormState type, Zod validation, channel fanout
  - phase: 02-catalog-calculator
    provides: EQUIPMENT dataset, formatPrice, buildRequestHref, Calculator component patterns
provides:
  - LeadForm component wired to submitLead via useActionState (LEAD-01)
  - CalculatorBanner — reads URLSearchParams, validates slug against EQUIPMENT dataset (D-06, T-03-10)
  - FormSuccess and FormError display states (D-03, D-05)
  - "#request" section on homepage — hero CTA landing target (D-01)
affects: [03-04-callback-modal, 04-trust-content]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "useActionState(submitLead, {status:'idle'}) — React 19 form action pattern for Server Actions"
    - "URLSearchParams read in useEffect with EQUIPMENT.find slug validation — prevents XSS via trusted dataset (T-03-10, T-03-11)"
    - "Inline hex colors in client components — Tailwind v4 CSS variable caveat workaround"
    - "Server component page.tsx renders client boundary via <LeadForm /> without becoming client itself"
    - "scroll-margin-top 96px via .scroll-anchor class in globals.css — header-offset anchor nav"

key-files:
  created:
    - components/forms/LeadForm.tsx
    - components/forms/CalculatorBanner.tsx
    - components/forms/FormSuccess.tsx
    - components/forms/FormError.tsx
  modified:
    - app/page.tsx

key-decisions:
  - "Homepage section order stays as-is for Phase 3 (LEAD-01 correct): assortment/trust content ABOVE #request form deferred to Phase 4 (Trust & Content)"
  - "CalculatorBanner renders hidden fields equipment/months/estimatedCost inside the form — co-locates display and data submission in one component"
  - "FormError is inline (form stays retryable) — not a replacement state — matching D-05 fallback phone requirement"
  - "sourcePage hidden field populated via useEffect with document.location.pathname — server component cannot read client URL"
  - "LeadForm uses 'use client' boundary; app/page.tsx remains server component — minimal client surface"

patterns-established:
  - "Pattern: URLSearchParams slug validation via EQUIPMENT.find — never insert raw query params into DOM (T-03-10/T-03-11)"
  - "Pattern: useActionState for Server Action forms — state.status discriminated union drives render (idle/success/error/validation)"
  - "Pattern: FormSuccess/FormError accept heading/body props with defaults — reusable in modal (plan 04)"

requirements-completed: [LEAD-01]

# Metrics
duration: ~30min (split across two executor runs)
completed: 2026-06-11
---

# Phase 3 Plan 03: Lead Form Summary

**Lead capture form (#request section) on homepage — useActionState + submitLead, calculator pre-fill banner, success/error/validation states, honeypot + 152-FZ consent, verified visually by user**

## Performance

- **Duration:** ~30 min (tasks 1–3 by first executor; task 4 human-verify resolved in continuation)
- **Started:** 2026-06-11T20:00:00Z (estimated)
- **Completed:** 2026-06-11
- **Tasks:** 4 (3 auto + 1 human-verify checkpoint)
- **Files modified:** 5

## Accomplishments

- Full lead form built with useActionState hooked into submitLead Server Action — closes LEAD-01
- CalculatorBanner reads URLSearchParams, validates slug via EQUIPMENT.find (T-03-10 mitigation), renders above form with hidden equipment/months/estimatedCost fields for Server Action context (D-06, D-07)
- FormSuccess/FormError display states implement D-03 ("Свяжемся в течение рабочего дня") and D-05 (phone fallback +7 993 290-16-11)
- Homepage #request section added under hero: navy background, white form card, 55%/45% desktop two-column layout (right column = Phase 4 trust placeholder), scroll-anchor offset for header
- Honeypot (name="website", sr-only, tabIndex=-1), hidden formType="заявка", consent text 152-FZ with /privacy link — all per D-09/D-11/D-01
- Visual verification passed by user: form, calculator banner, success state, mobile layout all confirmed acceptable

## Task Commits

Each task was committed atomically:

1. **Task 1: CalculatorBanner + FormSuccess + FormError** - `6686d00` (feat)
2. **Task 2: LeadForm — useActionState + submitLead** - `c3eaeba` (feat)
3. **Task 3: #request section in app/page.tsx** - `de19245` (feat)
4. **Task 4: Visual verification checkpoint** - approved by user (no code commit — verification only)

## Files Created/Modified

- `components/forms/CalculatorBanner.tsx` — reads URLSearchParams, validates slug via EQUIPMENT.find, renders read-only pre-fill banner with hidden fields; returns null for invalid/missing params
- `components/forms/FormSuccess.tsx` — success card (bg #F0FDF4), heading/body props with defaults "Заявка принята" / "Свяжемся в течение рабочего дня", aria-live=polite, reusable in modal (plan 04)
- `components/forms/FormError.tsx` — inline error block (bg #FEF2F2, role=alert), phone fallback +7 993 290-16-11, form stays retryable (D-05)
- `components/forms/LeadForm.tsx` — 'use client', useActionState(submitLead), honeypot + hidden fields, name+phone (required) + comment (optional), inline validation errors, pending state, consent text
- `app/page.tsx` — hero preserved, #request section added below: navy bg, form card, scroll-anchor, two-column desktop layout (55% form / 45% Phase 4 trust placeholder)

## Decisions Made

**Homepage section order deferred to Phase 4:**
During Task 4 checkpoint review, the question arose of why the lead form sits immediately after the hero before the visitor has seen the equipment assortment. Decision: form placement stays as-is for Phase 3 — it correctly implements LEAD-01 and serves as the hero CTA + calculator landing target. The homepage section order (inserting assortment/trust content ABOVE #request so a cold visitor sees value before the form) is deferred to Phase 4 (Trust & Content), which owns homepage composition and the trust block. The empty 45% right column in the #request section is already a Phase 4 placeholder.

**CalculatorBanner renders hidden fields co-located with display:**
Rather than exporting values to be threaded through LeadForm, CalculatorBanner renders `<input type="hidden">` elements for equipment/months/estimatedCost directly inside the component, which renders inside `<form>`. Clean co-location of display and data.

**FormError is inline, not a replacement state:**
Matches D-05 — form stays retryable after a full channel failure. Only server errors (status="error") show FormError; validation errors (status="validation") show per-field inline messages.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed ESLint next/no-html-link-for-pages in CalculatorBanner**
- **Found during:** Task 2 (LeadForm integration of CalculatorBanner)
- **Issue:** CalculatorBanner used `<a href="/catalog#calculator">` — Next.js ESLint rule requires `<Link>` for internal page navigation
- **Fix:** Replaced `<a>` with `next/link <Link>` for the "изменить" link
- **Files modified:** components/forms/CalculatorBanner.tsx
- **Verification:** npm run build passed without lint errors
- **Committed in:** c3eaeba (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking — ESLint rule)
**Impact on plan:** Minor fix required for build. No scope creep.

## Issues Encountered

None beyond the ESLint fix above.

## User Setup Required

None — no external service configuration required by this plan. (Real channel delivery requires `.env.local` credentials configured in plan 03-02.)

## Known Stubs

**Right column trust placeholder (app/page.tsx):** The 45% right column in the #request section currently renders an empty div. This is an intentional Phase 4 placeholder — the trust block content (advantages, contact info) is owned by Phase 4: Trust & Content. The form itself is fully functional; this stub does not prevent LEAD-01 from being achieved.

## Next Phase Readiness

- Plan 03-04 (callback modal) can proceed: FormSuccess and FormError accept props, reusable without modification; submitLead Server Action is wired and tested
- Phase 4 owns homepage section order and trust block — the #request section's 45% right column is ready to receive content
- Homepage IA decision (cold visitor sees value before form) is documented as a deferred item in STATE.md for Phase 4 planning

## Self-Check: PASSED

- `6686d00`, `c3eaeba`, `de19245` confirmed via `git log --oneline --grep="03-03"`
- `npx tsc --noEmit` — no errors
- `npm run build` — green (13 static pages generated)
- All 5 files exist and were verified via git show --stat

---
*Phase: 03-lead-capture-engine*
*Completed: 2026-06-11*
