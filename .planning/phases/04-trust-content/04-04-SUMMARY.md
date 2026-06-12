---
phase: 04-trust-content
plan: "04"
subsystem: homepage-sections
tags: [geography, contacts, reassurance, info-02, info-03, server-component]
dependency_graph:
  requires: ["04-01", "04-03"]
  provides: ["INFO-02", "INFO-03", "D-21-contacts"]
  affects: ["app/page.tsx"]
tech_stack:
  added: []
  patterns: ["Server Component sections", "scroll-anchor id pattern", "constants import for tel:/mailto:"]
key_files:
  created:
    - components/sections/RequestReassurance.tsx
    - components/sections/GeographyContacts.tsx
  modified:
    - app/page.tsx
decisions:
  - "RequestReassurance uses muted-white icons (not orange) — orange #F26522 reserved for CTA per UI-SPEC"
  - "BASES simplified to string array (city names only) since exact addresses are placeholders"
  - "Right column wrapper changed from hidden lg:flex to hidden lg:block to match plan spec"
metrics:
  duration: "~8 minutes"
  completed: "2026-06-12"
  tasks: 3
  files: 3
---

# Phase 04 Plan 04: Geography, Contacts & Reassurance Summary

**One-liner:** GeographyContacts section with #contacts scroll-anchor (INFO-02/03) + RequestReassurance component replacing inline column in #request (D-21).

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | RequestReassurance component | a2b16e6 | components/sections/RequestReassurance.tsx |
| 2 | GeographyContacts section with #contacts anchor | 2a46f24 | components/sections/GeographyContacts.tsx |
| 3 | Wire reassurance + geography into homepage | 4d26404 | app/page.tsx, components/sections/GeographyContacts.tsx |

## Verification Results

- `/#contacts` anchor resolves via `id="contacts" className="scroll-anchor"` → 96px offset from globals.css
- All three regions present: Западная Сибирь, Казахстан, Якутия
- All three bases present: Омск, Бестях, Семипалатинск — city-level with TODO markers for exact addresses
- `tel:+79932901611` and `mailto:info@example.com` both sourced from `lib/leads/constants.ts`
- RequestReassurance renders in `#request` right column (no `aria-hidden`)
- Section order: Hero → Advantages → RentalConditions → #request(+reassurance) → #contacts
- `npx tsc --noEmit` clean; `npm run build` succeeds

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed orange icons from inline reassurance**
- **Found during:** Task 1 (creating RequestReassurance component)
- **Issue:** The previous inline implementation in `app/page.tsx` (from 04-03) used `color="#F26522"` on CheckCircle2 icons in the reassurance column, violating the UI-SPEC orange reservation rule (orange = CTA only)
- **Fix:** New RequestReassurance component uses `rgba(255, 255, 255, 0.6)` for check icons (muted white on navy)
- **Files modified:** components/sections/RequestReassurance.tsx
- **Commit:** a2b16e6

**2. [Rule 1 - Bug] Fixed ESLint no-unused-vars in GeographyContacts**
- **Found during:** Task 3 (npm run build)
- **Issue:** `BASES` array included `address` field that was never used in the render (displayed hardcoded "Адрес уточняется" instead)
- **Fix:** Simplified BASES to `string[]` (city names only); address is a TODO placeholder anyway
- **Files modified:** components/sections/GeographyContacts.tsx
- **Commit:** 4d26404

## Known Stubs

| Stub | File | Reason |
|------|------|--------|
| `CONTACT_EMAIL = 'info@example.com'` | lib/leads/constants.ts | D-27: real email not yet provided by client. TODO marker present. |
| Base addresses show "Адрес уточняется" | components/sections/GeographyContacts.tsx | D-24: exact postal addresses not yet confirmed by client. TODO comment present. |

These stubs do not block the plan goal (geography section and contact links render correctly). Placeholders will be replaced when the client provides real data.

## Threat Surface Scan

T-04-05 (Information Disclosure): CONTACT_EMAIL is `info@example.com` placeholder — no real private data exposed. Base addresses are city-level only. Compliant with threat register.

T-04-06 (Tampering/Injection): tel:/mailto: hrefs built from static constants — no user input in href construction. No injection vector.

No new threat surface beyond what was in the plan's threat model.

## Self-Check: PASSED

- `components/sections/RequestReassurance.tsx` — FOUND
- `components/sections/GeographyContacts.tsx` — FOUND
- `app/page.tsx` — contains GeographyContacts and RequestReassurance — VERIFIED
- Commits a2b16e6, 2a46f24, 4d26404 — EXIST (git log confirms)
- `npm run build` — PASSED
