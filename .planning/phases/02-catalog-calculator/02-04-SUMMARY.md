---
phase: "02-catalog-calculator"
plan: "04"
subsystem: "catalog"
tags: ["calculator", "catalog-page", "client-component", "redesign", "checkpoint"]
dependency_graph:
  requires: ["02-01", "02-02", "02-03"]
  provides: ["components/catalog/Calculator.tsx", "app/catalog/page.tsx", "catalog-redesign"]
  affects: ["lead-form-cta", "header-nav", "home-hero", "detail-page"]
tech_stack:
  added: ["next/font Oswald (display)"]
  patterns:
    - "client calculator: useState + derived total, clamp [1,12]"
    - "trusted-slug CTA href (T-02-08/09 mitigation)"
    - "dark navy 'instrument panel' surface language"
    - "local equipment imagery in public/equipment (no remote patterns)"
key_files:
  created:
    - "components/catalog/Calculator.tsx"
    - "app/catalog/page.tsx"
    - "public/equipment/sany-500.jpg (+5 unit photos)"
  modified:
    - "app/layout.tsx (Oswald font)"
    - "app/globals.css (display token, dark slider, blueprint grid, scroll-anchor)"
    - "components/layout/Header.tsx (catalog groups as direct nav)"
    - "components/catalog/EquipmentCard.tsx (premium redesign)"
    - "app/catalog/[slug]/page.tsx (navy price panel, operator removed)"
    - "app/page.tsx (hero copy, operator removed)"
decisions:
  - "Operator messaging removed sitewide per user (2026-06-11) — SUPERSEDES CALC-01 wording 'оператор включён в цену'. Replaced with 'аренда от 1 месяца'. Aligns with questionnaire answer 'можно без оператора'."
  - "Catalog groups surfaced as DIRECT header nav (Краны/Буровые установки/Спецтехника), not a dropdown — only 3 groups, dropdown was a needless click (user request)."
  - "Design language: industrial 'control panel' — navy as surface, orange reserved for action; Oswald display font + Inter body; calculator rebuilt as dark instrument panel."
  - "Real equipment photos (Unsplash, free license) downloaded locally to public/equipment/{slug}.jpg — representative category placeholders, to be replaced with real fleet photos (D-12). Kept local (no images.remotePatterns) — preserves T-02-01."
  - "Worktree isolation disabled (workflow.use_worktrees=false) — Node project needs node_modules; sequential execution on main."
metrics:
  completed: "2026-06-11"
  tasks_completed: 3
  checkpoint: "human-verify (Task 3) — approved after redesign review"
---

# Phase 2 Plan 4: Calculator + Catalog Page (with checkpoint-driven redesign)

**One-liner:** Online cost calculator (rate × months) and the `/catalog` page that assembles equipment groups + calculator — then a user-directed premium redesign of the whole Phase-2 surface at the human-verify checkpoint.

## Tasks Completed

| # | Task | Commit(s) | Files |
|---|------|-----------|-------|
| 1 | Calculator — клиентский калькулятор стоимости | dfc729d → redesigned 74a2a51 | components/catalog/Calculator.tsx |
| 2 | Страница каталога /catalog — группы + калькулятор | 31c740b → redesigned 0b78731 | app/catalog/page.tsx |
| 3 | Checkpoint: human-verify (визуальная проверка) | — | approved after redesign |

## What Was Built

**Calculator** (`components/catalog/Calculator.tsx`) — client component:
- `selectedSlug` + `months` state; derived `total = rate × months` (linear, D-03/D-06)
- Native `<select>` (closed slug set), range slider + stepper, clamp `[1,12]`
- `aria-live` readout; CTA `href="/#request?equipment={slug}&months={N}"` (trusted slug, T-02-08/09)
- Disabled CTA state until a unit is selected

**Catalog page** (`app/catalog/page.tsx`) — server component:
- Groups in CAT-01 order (crane → drilling → special) with anchors `#crane/#drilling/#special`
- `EquipmentCard` grid per group + `CatalogEmptyState` fallback + Calculator section
- Unique metadata

## Checkpoint Resolution (Task 3 — human-verify, gate: blocking)

The human-verify checkpoint was **not approved as-is**. The user reviewed the working path in-browser and directed a redesign. After the redesign was implemented and reviewed via screenshots (catalog, calculator populated, detail, header), the user **approved** ("Финализировать Фазу 2").

## Deviation: Phase-2 UI Redesign (user-directed at checkpoint)

A substantial, intentional scope expansion beyond the original plan, requested by the user at the checkpoint. Engaged the `impeccable` design skill; studied ms-piter.ru for information architecture (not visual style).

- **Type system:** added Oswald (condensed industrial, Cyrillic) for display + numeric readouts; Inter retained for body. (`app/layout.tsx`, `app/globals.css`)
- **Calculator → dark "instrument panel":** navy surface, blueprint grid, large Oswald tabular readout, orange CTA — the page's visual signature.
- **EquipmentCard:** type badge, real image with hover zoom, dotted-leader specs, Oswald price, refined hover lift.
- **Catalog page:** navy hero band + stat strip, icon group headers with counts + section anchors.
- **Header:** catalog groups (Краны / Буровые установки / Спецтехника) as direct top-level nav (dropdown removed per user).
- **Detail page:** navy price/CTA panel mirroring the calculator; refined spec table; breadcrumb.
- **Home hero:** copy + type pass.
- **Imagery:** 6 real equipment photos (Unsplash, free license) downloaded locally to `public/equipment/` — fixes the broken-placeholder issue; representative category photos pending real fleet photos (D-12).
- **Copy:** "оператор" removed from all site-facing surfaces (see decisions — supersedes CALC-01 wording).

## Acceptance Criteria Verification

- [x] CAT-01: catalog grouped by type, order Краны → Буровые установки → Спецтехника
- [x] CALC-01: cost = unit rate × months (linear, no operator toggle). NOTE: "оператор включён" wording removed per user decision.
- [x] CALC-02: CTA carries `equipment={slug}&months={N}` to `/#request`
- [x] Calculator default state «— ₽», CTA disabled until selection
- [x] months clamped to [1,12]
- [x] `npm run build` green — 12 pages, 6 SSG detail routes
- [x] `npx tsc --noEmit` clean

## Threat Flags

None new. T-02-08/09 (calculator input → href) still mitigated: slug from closed `<select>` set, months clamped to integer [1,12]. Imagery kept local (no `images.remotePatterns`) — T-02-01 preserved.

## Known Stubs

- Equipment photos are representative Unsplash placeholders, not the exact machine models — replace with real fleet photos later (D-12). Same filenames in `public/equipment/`.
- `/about` and `/contacts` header links target Phase-4 pages (currently 404).

## Self-Check: PASSED

- [x] Calculator.tsx + catalog/page.tsx exist; both rebuilt in redesign
- [x] Commits verified: dfc729d, 31c740b, e69cbf2, 5932e13, 0b78731, 74a2a51
- [x] `npm run build` EXIT=0; `/catalog` + 6 `/catalog/[slug]` prerendered
- [x] No "оператор" in app/ or components/
- [x] Calculator math verified live: KOMATSU 850 000 × 3 = 2 550 000 ₽
