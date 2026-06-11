---
phase: 03-lead-capture-engine
plan: "05"
subsystem: ui
tags: [privacy, rsc, 152-fz, seo, static-page]

requires:
  - phase: 03-lead-capture-engine
    provides: D-11 consent link target (/privacy href in LeadForm and CallbackForm)

provides:
  - Static RSC page at /privacy with full 152-ФЗ privacy policy (12 sections)
  - generateMetadata() with unique SEO title and description
  - Back-link to home page, B2B Russian copy per D-17

affects:
  - 03-lead-capture-engine plans 03, 04 (LeadForm, CallbackForm — consent link href="/privacy")

tech-stack:
  added: []
  patterns:
    - "Static RSC page with no client boundary — generateMetadata() + default export, no 'use client'"
    - "Tailwind hover via className (text-[#F26522]) instead of JS onMouseOver in RSC"

key-files:
  created:
    - app/privacy/page.tsx
  modified: []

key-decisions:
  - "Hover effect on email link uses Tailwind class hover:text-[#F26522] (not onMouseOver) — RSC cannot accept event handler props"
  - "generateMetadata is sync (not async) — static page needs no await, matches pattern analog"
  - "Tailwind text-[#0F2A47] + hover:text-[#F26522] avoids inline style specificity conflict"

patterns-established:
  - "RSC-page pattern: static content pages use sync generateMetadata() + default export, no 'use client', no async params"
  - "Link hover in RSC: use Tailwind hover: prefix with hardcoded hex class, not JS event handlers"

requirements-completed: [LEAD-01, LEAD-02]

duration: 5min
completed: 2026-06-11
---

# Phase 3 Plan 05: Privacy Page Summary

**Static RSC page /privacy with 12-section 152-ФЗ personal data policy, company placeholder details, and SEO metadata — resolves the broken consent link in LEAD-01/LEAD-02 forms**

## Performance

- **Duration:** 5 min
- **Started:** 2026-06-11T19:34:04Z
- **Completed:** 2026-06-11T19:38:53Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments

- Created `app/privacy/page.tsx` — static Server Component at route /privacy
- 12 sections following ms-piter.ru/privacy-policy structure (D-12): Общие положения → Контактная информация
- All company details are placeholders [НАЗВАНИЕ КОМПАНИИ]/[ИНН]/[ЮРИДИЧЕСКИЙ АДРЕС]/[EMAIL ДЛЯ ОБРАЩЕНИЙ]/[ТЕЛЕФОН ДЛЯ ОБРАЩЕНИЙ] — client fills before publication (A5/D-12)
- Section 7 excludes payment systems (no online payments on this site)
- Unique SEO title and meta description via generateMetadata()
- Back-link «← Вернуться на главную» per UI-SPEC; B2B Russian copy, no exclamation marks (D-17)
- Both `npx tsc --noEmit` and `npm run build` pass; /privacy builds as static page (○)

## Task Commits

1. **Task 1: Privacy page /privacy — RSC, 12 sections 152-ФЗ with placeholders** - `d677776` (feat)

**Plan metadata:** *(this SUMMARY)*

## Files Created/Modified

- `app/privacy/page.tsx` — Static RSC privacy policy page, 12 sections, SEO metadata, B2B copy

## Decisions Made

- Hover effect on email link in section 12 uses Tailwind `hover:text-[#F26522]` class instead of `onMouseOver`/`onMouseOut` JS event handlers — Server Components cannot accept event handler props; this is the correct RSC-safe pattern
- `generateMetadata()` is synchronous (not `async`) — no data fetching needed for a static page; matches the analog from catalog/[slug]/page.tsx signature while simplifying the RSC
- `text-[#0F2A47]` Tailwind class for the link default color (not inline style) prevents specificity conflict with the hover class

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed JS event handlers from RSC email link in section 12**

- **Found during:** Task 1 (npm run build)
- **Issue:** Used `onMouseOver`/`onMouseOut` on an `<a>` element inside a Server Component. Next.js build failed with: "Event handlers cannot be passed to Client Component props" during static prerendering of /privacy
- **Fix:** Replaced inline-style JS hover with Tailwind class approach: `className="underline text-[#0F2A47] hover:text-[#F26522] transition-colors"` — no event handlers needed; pure CSS hover works correctly in RSC static output
- **Files modified:** app/privacy/page.tsx
- **Verification:** `npm run build` passed after fix; /privacy renders as static ○ route
- **Committed in:** d677776 (Task 1 commit — fix applied before commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — bug caught at build time)
**Impact on plan:** Fix necessary for RSC correctness. Result is actually cleaner (pure CSS hover vs JS). No scope change.

## Issues Encountered

None beyond the auto-fixed deviation above.

## User Setup Required

None — no external service configuration required. Company details ([НАЗВАНИЕ КОМПАНИИ], [ИНН], etc.) are filled manually by the client before publication.

## Next Phase Readiness

- /privacy is live and renders correctly as a static page
- Consent link `href="/privacy"` in LeadForm (plan 03) and CallbackForm (plan 04) now resolves instead of 404
- LEAD-01 and LEAD-02 consent requirements (D-11) are satisfied
- Phase 3 plan 05 of 05 complete — all 5 plans executed

## Known Stubs

None — this is a static informational page with no data sources to wire. Placeholder text `[НАЗВАНИЕ КОМПАНИИ]`, `[ИНН]`, `[ЮРИДИЧЕСКИЙ АДРЕС]`, `[EMAIL ДЛЯ ОБРАЩЕНИЙ]`, `[ТЕЛЕФОН ДЛЯ ОБРАЩЕНИЙ]` are intentional per plan requirements (D-12, A5) — the client fills them before publication. This is a documented business requirement, not a technical stub.

## Self-Check

- [x] `app/privacy/page.tsx` exists on disk
- [x] Contains `generateMetadata` (grep confirmed: 1 match)
- [x] Contains h1 "Политика конфиденциальности"
- [x] Contains all 12 numbered section headings (grep count: 12)
- [x] Contains placeholders [НАЗВАНИЕ КОМПАНИИ] and [ИНН]
- [x] Does NOT contain "оплат" (payment systems excluded per D-12)
- [x] Commit `d677776` exists in git log

## Self-Check: PASSED

---
*Phase: 03-lead-capture-engine*
*Completed: 2026-06-11*
