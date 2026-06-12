---
phase: 04-trust-content
plan: 02
subsystem: ui
tags: [nextjs, tailwind, navigation, footer, tel, mailto, contacts]

# Dependency graph
requires:
  - phase: 04-01
    provides: CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164, CONTACT_EMAIL constants in lib/leads/constants.ts
provides:
  - Header nav without /about, Контакты pointing to /#contacts (D-20)
  - Footer with tel: + mailto: clickable links on every page (INFO-03, D-26)
  - Zero prefetch-404 nav errors (closes deferred Phase 3 item)
affects: [04-03, 04-04, phase-5-design-polish]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Server Component Footer imports compile-time constants directly (no 'use client' needed)
    - Contact links styled muted (#8899AA), not orange — color reservation enforced

key-files:
  created: []
  modified:
    - components/layout/Header.tsx
    - components/layout/Footer.tsx

key-decisions:
  - "D-20: /about removed from nav (deferred route), /contacts → /#contacts anchor"
  - "INFO-03 delivered via Footer (present on all pages) using CONTACT_PHONE_E164/DISPLAY + CONTACT_EMAIL from constants"
  - "prefetch:false workarounds dropped — all remaining nav targets are real in-app targets"
  - "ButtonPrimary CTA in Footer now has href='/#request' (was missing href — implicit bug fix)"

patterns-established:
  - "Contact info (tel:/mailto:) sourced exclusively from lib/leads/constants.ts — single source of truth"
  - "Color reservation: #F26522 (orange) on CTA only; contact links use muted #8899AA"

requirements-completed: [INFO-03]

# Metrics
duration: 3min
completed: 2026-06-12
---

# Phase 4 Plan 02: Nav Cleanup & Footer Contacts Summary

**Header nav stripped of stub routes (/about removed, /contacts → /#contacts); Footer wired to tel:/mailto: constants so every page carries a clickable phone and email (INFO-03)**

## Performance

- **Duration:** 3 min
- **Started:** 2026-06-12T13:22:11Z
- **Completed:** 2026-06-12T13:25:25Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Removed /about from Header NAV_LINKS and Footer FOOTER_NAV_LINKS (D-20, deferred route) — zero 404 prefetch errors in prod nav
- Changed Контакты href from /contacts to /#contacts in both Header and Footer (homepage anchor navigation)
- Dropped prefetch:false workarounds from Header — all nav targets now real, no suppression needed
- Footer Column 3: replaced static [телефон]/[email] placeholders with live tel: and mailto: anchors sourced from lib/leads/constants.ts
- INFO-03 satisfied: phone and email clickable on every page via the layout Footer

## Task Commits

Each task was committed atomically:

1. **Task 1: Clean Header nav — remove /about, Контакты → /#contacts** - `d6f0186` (feat)
2. **Task 2: Footer — remove /about, add tel: + mailto: contact links** - `5e4d28d` (feat)

**Plan metadata:** _(this commit)_

## Files Created/Modified
- `components/layout/Header.tsx` — removed О компании entry, changed Контакты href to /#contacts, dropped prefetch:false from all entries and DesktopLink signature
- `components/layout/Footer.tsx` — removed /about from FOOTER_NAV_LINKS, added /#contacts, imported CONTACT_PHONE_DISPLAY/E164/CONTACT_EMAIL, replaced placeholders with tel:/mailto: anchors; ButtonPrimary CTA now has href="/#request"

## Decisions Made
- Dropped prefetch entirely (not just changed to false) since all nav targets are now real: catalog hashes exist, /#contacts is a homepage anchor. No workaround needed.
- ButtonPrimary in Footer had no href attribute — added href="/#request" to wire it to the request form (caught as Rule 1 bug fix while reading the existing code).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Footer CTA ButtonPrimary was missing href**
- **Found during:** Task 2 (Footer implementation)
- **Issue:** `<ButtonPrimary>Оставить заявку</ButtonPrimary>` in Footer Column 3 had no `href` prop — clicking it did nothing (renders as `<button>` not `<a>` when href is absent)
- **Fix:** Added `href="/#request"` to wire it to the lead capture form
- **Files modified:** components/layout/Footer.tsx
- **Verification:** Build succeeds; ButtonPrimary renders as anchor with correct href
- **Committed in:** 5e4d28d (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - bug)
**Impact on plan:** Minor correctness fix. No scope creep.

## Issues Encountered
None — TypeScript clean, build succeeds on both tasks.

## User Setup Required
None - no external service configuration required.

## Known Stubs
- `CONTACT_EMAIL = 'info@example.com'` in lib/leads/constants.ts — placeholder; customer must provide real email (D-27). Renders in Footer mailto: link.
- `[Название]` in Footer Column 1 — company name placeholder (pre-existing, not this plan's scope).

## Threat Flags
None — static nav edits and compile-time constant anchors; no new network endpoints, user input, auth paths, or external calls introduced.

## Next Phase Readiness
- Header and Footer nav are clean: zero stub routes, zero prefetch-404 errors
- INFO-03 satisfied: clickable phone + email present on every page via Footer
- /#contacts anchor target will be implemented in plan 04-03 or 04-04 (ContactsSection on homepage)
- Ready for 04-03: homepage content sections (TrustSection, ConditionsSection)

---
*Phase: 04-trust-content*
*Completed: 2026-06-12*
