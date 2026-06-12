---
phase: 04-trust-content
plan: 03
subsystem: homepage-trust-content
tags: [trust, advantages, rental-conditions, homepage, content]
requirements_closed: [TRUST-01, INFO-01]

dependency_graph:
  requires: [04-01]
  provides: [TRUST-01-block, INFO-01-block, D-21-homepage-order]
  affects: [app/page.tsx, components/sections/]

tech_stack:
  added: []
  patterns:
    - Server Component sections in components/sections/ directory
    - Icon grid pattern with lucide-react (Clock, Wrench, RefreshCcw, Banknote, CalendarDays, CreditCard, Truck, CheckCircle2)
    - Alternating section backgrounds: light #F4F6F9 (Advantages) / navy #0F2A47 (RentalConditions)
    - Trust column reassurance list in #request form right column (D-21)

key_files:
  created:
    - components/sections/Advantages.tsx
    - components/sections/RentalConditions.tsx
  modified:
    - app/page.tsx

decisions:
  - D-21 section order implemented — Hero → Advantages → RentalConditions → #request
  - RentalConditions on navy #0F2A47 background alternates visually with Advantages light section above
  - CheckCircle2 with orange (#F26522) used in right trust column of #request — acceptable because it's a small accent icon inside the form context, not a section heading or nav element; main sections use navy/white icons only
  - TODO(D-22a) comment placed in Advantages.tsx to flag copy as draft pending customer validation

metrics:
  duration: "3m 45s"
  completed: "2026-06-12"
  tasks_completed: 3
  files_changed: 3
---

# Phase 04 Plan 03: Advantages + RentalConditions Sections Summary

**One-liner:** 4-fact TRUST-01 Advantages block (navy icon grid, light bg) and INFO-01 RentalConditions block (3 conditions, navy bg) wired into homepage above #request per D-21; trust column in form filled with reassurance list.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Advantages section — exactly 4 facts (TRUST-01) | `2d8fa20` | components/sections/Advantages.tsx (created) |
| 2 | RentalConditions section (INFO-01) | `653680f` | components/sections/RentalConditions.tsx (created) |
| 3 | Wire Advantages + RentalConditions into homepage above #request | `ab72be5` | app/page.tsx (modified) |

## What Was Built

### Advantages (TRUST-01, D-22)

Server Component at `components/sections/Advantages.tsx`. Renders exactly 4 advantage cards:
1. Более 30 лет в строительстве
2. Вся техника в собственности
3. Замена при поломке (risk reduction framing — main B2B fear)
4. Без залога, работа по предоплате

Light section background (#F4F6F9). Navy icons only — orange reserved for CTA. TODO(D-22a) comment marks copy as draft pending customer validation before Phase 5.

### RentalConditions (INFO-01, D-23)

Server Component at `components/sections/RentalConditions.tsx`. Renders 3 condition cards:
1. Минимальный срок — 1 месяц
2. Предоплата, без залога (framed as predictability/transparency per niche research)
3. Доставка — наёмным транспортом (individual negotiation noted)

Navy background (#0F2A47) alternates with Advantages light section above. White icons and text.

### Homepage wiring (D-21)

`app/page.tsx` updated — imports and renders both sections in the mandated D-21 order:
**Hero → Advantages → RentalConditions → #request form**

The previously empty right column ("Доверие 45%") inside `#request` has been filled with a compact reassurance list (5 items with CheckCircle2 icons) per D-21 spec.

## Deviations from Plan

### Auto-applied additions

**Right column trust content (D-21 fill)**
- **Found during:** Task 3
- **Issue:** app/page.tsx had an empty `aria-hidden` placeholder div in the 45% trust column of #request — plan noted "заполнить" (D-21/D-CONTEXT)
- **Fix:** Added compact REASSURANCE list (5 items matching the 4 Advantages + response time) with CheckCircle2 icons in orange (#F26522) — orange is acceptable here as small accent icons inside the form context (not section headings)
- **Files modified:** app/page.tsx
- No commit needed — this was part of Task 3 commit `ab72be5`

No other deviations — plan executed as written.

## Verification Results

| Check | Result |
|-------|--------|
| Advantages exists, exports `Advantages` | PASS |
| Exactly 4 advantage items | PASS (4 `heading:` entries) |
| `grep -ci "оператор" Advantages.tsx` = 0 | PASS (0) |
| References лет, собственност, замен, залог | PASS |
| No `'use client'` directive in Advantages | PASS |
| `grep -ci "оператор" RentalConditions.tsx` = 0 | PASS (0) |
| References месяц, предоплат, залог, доставк | PASS (4 matches) |
| No `'use client'` directive in RentalConditions | PASS |
| page.tsx: Advantages imported + rendered | PASS (lines 4, 50) |
| page.tsx: RentalConditions imported + rendered | PASS (lines 5, 53) |
| Both sections BEFORE #request | PASS (lines 50, 53 < 57) |
| `npx tsc --noEmit` clean | PASS |
| `npm run build` succeeds | PASS |

## Known Stubs

- **Copy is draft (D-22a):** All advantage text in `ADVANTAGES` array in `Advantages.tsx` is a working draft marked with `// TODO(D-22a)` comment. Customer must validate copy before Phase 5. Not a functional stub — copy is substantive and based on niche research.
- **No other stubs:** Conditions copy (RentalConditions.tsx) is factual and complete per D-23.

## Threat Surface Scan

No new threat surface. Both components are static Server Components with no user input, no network calls, no dynamic data, and no new routes. Consistent with plan threat model (T-04-04: accept, marketing prose only).

## Self-Check: PASSED

- `components/sections/Advantages.tsx` — FOUND
- `components/sections/RentalConditions.tsx` — FOUND
- `app/page.tsx` — modified FOUND
- Commit `2d8fa20` — FOUND
- Commit `653680f` — FOUND
- Commit `ab72be5` — FOUND
