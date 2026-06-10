---
phase: 02-catalog-calculator
plan: 01
subsystem: data-and-ui-primitives
tags: [data, ui-components, css, equipment-catalog, tailwind-v4]
dependency_graph:
  requires: []
  provides:
    - data/equipment.ts (Equipment type, EQUIPMENT array, formatPrice)
    - components/ui/ButtonPrimary.tsx (href variant)
    - components/ui/ButtonSecondary.tsx
    - app/globals.css (Phase 2 tokens, slider, reduced-motion)
  affects:
    - components/catalog/EquipmentCard.tsx (Plan 02)
    - components/catalog/Calculator.tsx (Plan 03)
    - app/catalog/page.tsx (Plan 02)
    - app/catalog/[slug]/page.tsx (Plan 04)
tech_stack:
  added:
    - Intl.NumberFormat('ru-RU') for price formatting
  patterns:
    - as const satisfies Equipment[] for typed static data
    - href prop renders <a> vs <button> conditional render pattern
    - Dual-token CSS strategy extended to Phase 2 color roles
key_files:
  created:
    - data/equipment.ts
    - components/ui/ButtonSecondary.tsx
    - public/equipment/.gitkeep
  modified:
    - components/ui/ButtonPrimary.tsx
    - app/globals.css
decisions:
  - "EQUIPMENT uses as const satisfies Equipment[] — preserves literal types for slug use in URL generation downstream"
  - "ButtonPrimary/ButtonSecondary share conditional render pattern (href → <a>, no href → <button>) rather than separate link components"
  - "globals.css added :focus-visible::-moz-range-thumb rule in addition to webkit for Firefox parity"
metrics:
  duration: 12 minutes
  completed_date: "2026-06-10"
  tasks_completed: 3
  tasks_total: 3
  files_created: 3
  files_modified: 2
---

# Phase 02 Plan 01: Data Foundation & UI Primitives Summary

**One-liner:** Typed equipment data source (`data/equipment.ts`) with 6 real units, `formatPrice` via `Intl.NumberFormat('ru-RU')`, `ButtonPrimary` href-variant, new `ButtonSecondary` outlined CTA, and `globals.css` Phase 2 extensions (tokens, slider, reduced-motion).

---

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Источник данных data/equipment.ts | `aeb4a57` | data/equipment.ts, public/equipment/.gitkeep |
| 2 | ButtonPrimary href-вариант + ButtonSecondary | `ab37e39` | components/ui/ButtonPrimary.tsx, components/ui/ButtonSecondary.tsx |
| 3 | Расширение globals.css | `d64cf45` | app/globals.css |

---

## What Was Built

### Task 1 — data/equipment.ts

- `export type EquipmentType = 'crane' | 'drilling' | 'special'`
- `export type Equipment` with all specified fields: slug, name, type, keySpec, specs, monthlyRateRub (number|null), imageSrc, imageAlt, description?, videoUrl?, pdfUrl?
- `export const EQUIPMENT` (6 units as const satisfies Equipment[]):
  - Краны (1): Гусеничный кран SANY 500+ — ₽3 500 000/мес
  - Буровые (3): BAUER BG 24+, SANY 280+, BAUER BG-24 — ₽2 200 000 / ₽1 900 000 / ₽1 600 000
  - Спецтехника (2): Экскаватор KOMATSU PC-270-7, Бульдозер TY-160 — ₽850 000 / ₽650 000
- `export function formatPrice(rub: number): string` — thin wrapper around `Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })`
- Reserved fields videoUrl/pdfUrl present in type, absent from all v1 data objects

### Task 2 — Button Components

**ButtonPrimary (extended):**
- Added `href?: string` prop
- When `href` is set: renders `<a href={href}>` with identical classes, inline style, hover handlers, focus ring
- When `href` is absent: original `<button>` behavior preserved
- Extracted `SHARED_CLASSES` and `FOCUS_RING` constants to eliminate duplication

**ButtonSecondary (new):**
- `'use client'` directive, named export `ButtonSecondary`
- Transparent bg / `#F26522` border and text / hover `rgba(242,101,34,0.08)` via onMouseEnter/Leave
- Same `href?` conditional render pattern as ButtonPrimary
- Hardcoded hex everywhere (no `var(--color-*)`) per Tailwind v4 caveat

### Task 3 — globals.css Extensions

1. **New color tokens** added to both `@theme inline` and `:root`:
   - `--color-secondary-text: #5A6B7B`
   - `--color-card-border: #E2E8F0`
   - `--color-card-border-hover: #B0BEC5`
   - `--color-stripe: #EEF1F5`
   - `--color-accent-hover: #D4541A`

2. **Reduced motion:** `@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }`

3. **Range slider thumb:** `::-webkit-slider-thumb` + `::-moz-range-thumb` (20×20px circle, `#0F2A47` bg, white border, shadow)

4. **Focus ring on thumb:** `:focus-visible::-webkit-slider-thumb` + `:focus-visible::-moz-range-thumb` (2px solid #F26522)

---

## Verification

- `npx tsc --noEmit` — PASS (0 errors)
- `npm run build` — PASS (static build, 0 errors)

---

## Deviations from Plan

### Auto-added (Rule 2)

**1. [Rule 2 - Missing] Added `:focus-visible::-moz-range-thumb` focus ring**
- Found during: Task 3
- Issue: Plan spec only referenced webkit focus-visible; Firefox users would not see focus ring on slider thumb
- Fix: Added `input[type='range']:focus-visible::-moz-range-thumb` rule alongside webkit variant
- Files modified: app/globals.css
- Commit: d64cf45

**2. [Rule 2 - Missing] Extracted SHARED_CLASSES and FOCUS_RING constants in ButtonPrimary**
- Found during: Task 2
- Issue: Plan required DRY link/button render — shared classes needed to be factored out to avoid duplication across two branches
- Fix: Extracted to module-level constants before conditional render
- Files modified: components/ui/ButtonPrimary.tsx
- Commit: ab37e39

---

## Known Stubs

| File | Field | Reason |
|------|-------|--------|
| data/equipment.ts | monthlyRateRub values | Placeholder rates per D-06; real rates to be filled from client questionnaire (анкета №2) |
| data/equipment.ts | specs for sany-280, bauer-bg-24 | Limited public spec data; to be expanded from client questionnaire |
| public/equipment/*.jpg | All imageSrc paths | Real/stock photos to be added later per D-12; next/image renders broken placeholder in v1 (acceptable) |

---

## Threat Surface Scan

No new security surface introduced. This plan delivers static typed data and UI primitives with no network endpoints, no user input, no auth paths, and no file system access beyond static asset paths fixed at build time. Threat model (T-02-01, T-02-02) mitigations confirmed: all imageSrc values are local `/equipment/{slug}.jpg` paths; all slugs are developer-authored latin kebab-case.

---

## Self-Check: PASSED

- `data/equipment.ts` exists: FOUND
- `components/ui/ButtonSecondary.tsx` exists: FOUND
- `components/ui/ButtonPrimary.tsx` modified: FOUND
- `app/globals.css` modified: FOUND
- `public/equipment/.gitkeep` exists: FOUND
- Commit aeb4a57: FOUND
- Commit ab37e39: FOUND
- Commit d64cf45: FOUND
