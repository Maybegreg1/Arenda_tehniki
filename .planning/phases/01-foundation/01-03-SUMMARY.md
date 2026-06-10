---
phase: 01-foundation
plan: 03
subsystem: ui
tags: [next, react, tailwind, server-component, footer, responsive, layout]

# Dependency graph
requires:
  - phase: 01-foundation (plan 01-01)
    provides: ButtonPrimary CTA component, Footer stub, app/layout.tsx Footer wiring
provides:
  - Full responsive Footer Server Component (3-col desktop / stacked mobile)
  - Darker copyright bottom bar rendered on every page via root layout
  - Footer navigation repeating the header nav links
affects: [02-catalog, 04-content, any phase rendering pages inside the root layout]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Server Component footer: static markup, no client directive, client-island CTA via ButtonPrimary"
    - "Color reservation enforced in markup — orange #F26522 only on the CTA, navy/muted/white elsewhere"
    - "Tailwind v4 colors via hardcoded hex / inline style (never the CSS-variable arbitrary class syntax)"

key-files:
  created: []
  modified:
    - components/layout/Footer.tsx

key-decisions:
  - "Used RESEARCH Pattern 4 + UI-SPEC over the AGARU footer reference (AGARU uses the bg-[--var] anti-pattern that fails in Tailwind v4)"
  - "Footer nav rendered as a semantic <ul>/<li> list inside <nav aria-label> for accessibility"
  - "Phone/email left as Phase-1 placeholders per UI-SPEC + threat register T-03-02 (real values land in Phase 4)"

patterns-established:
  - "Pattern: layout container w-full max-w-[1200px] mx-auto px-4 md:px-8 reused for both the footer body and the copyright bar"
  - "Pattern: responsive grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 for 3-col → stacked"

requirements-completed: [TECH-03]

# Metrics
duration: 9min
completed: 2026-06-10
---

# Phase 1 Plan 03: Footer Summary

**Responsive 3-column Footer Server Component (brand+tagline / nav / contacts+CTA) that stacks to one column on mobile, with a darker #0A1F38 copyright bottom bar rendered on every page.**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-06-10
- **Completed:** 2026-06-10
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Replaced the plan-01 Footer stub with a production-ready Server Component matching the UI-SPEC Footer Structure.
- 3-column desktop body (brand+tagline, navigation, contacts+CTA) collapses to a single stacked column with a 24px gap on mobile (`grid-cols-1 md:grid-cols-3 gap-6`).
- Footer renders the orange `Оставить заявку` CTA via the imported `ButtonPrimary` client island; orange is reserved to the CTA only.
- Added a darker `#0A1F38` copyright bottom bar (40px, faint top hairline) with the exact Russian copyright line.
- `npm run build` green (5/5 static pages); `app/layout.tsx` left untouched.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build responsive 3-column footer body + nav + CTA** - `2c5ba5d` (feat)
2. **Task 2: Add darker copyright bottom bar** - `b37754e` (feat)

**Plan metadata:** committed with this SUMMARY (docs: complete plan)

## Files Created/Modified
- `components/layout/Footer.tsx` - Full Footer Server Component: 3-col responsive body (brand+tagline, nav links, contacts+CTA) + darker copyright bottom bar.

## Decisions Made
- **Followed RESEARCH Pattern 4 / UI-SPEC, not the AGARU footer verbatim.** The AGARU reference (`components/footer.tsx`) uses `bg-[--color-surface]` — the exact Tailwind v4 CSS-variable arbitrary-class anti-pattern called out in RESEARCH Pitfall 2. Colors were applied via hardcoded hex / inline style instead, keeping the reserved-palette contract intact.
- **Footer nav as a semantic list** inside `<nav aria-label="Навигация в подвале">` for screen-reader structure.
- **Phone/email placeholders** kept as `[телефон]` / `[email]` text per UI-SPEC and threat register T-03-02 (accept) — real contact values are a Phase 4 content concern.

## Deviations from Plan

None - plan executed exactly as written.

One in-flight correction worth noting (not a deviation rule, fixed before the Task 1 commit): the verification check `!c.includes('use client')` is a naive substring match, so an explanatory doc-comment mentioning the literal phrase tripped it even though the file has no client directive. The comment was reworded to satisfy both the automated check and the success criterion ("does NOT contain 'use client'"). The file is and remains a Server Component.

## Issues Encountered
None - both task verifications and the production build passed.

## Threat Surface
No new security-relevant surface. Footer is static server-rendered markup with no input handling; nav hrefs are hardcoded internal route literals (T-03-01 accept); contact text is placeholder only (T-03-02 accept); no new package installs (T-03-SC). ASVS V2–V6 remain not applicable.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Layout shell (Header + Footer + container grid) is complete and renders on every page via the root layout — phase pages can now be built inside this shell.
- Real company name, phone, and email still use `[Название]` / `[телефон]` / `[email]` placeholders by design; the Phase 4 content pass should replace them.

## Self-Check: PASSED
- FOUND: components/layout/Footer.tsx
- FOUND commit 2c5ba5d (Task 1: footer body)
- FOUND commit b37754e (Task 2: copyright bar)
- `app/layout.tsx` last modified in plan 01-01 (b033efe) — untouched by this plan
- `npm run build` exit 0 (5/5 static pages)

---
*Phase: 01-foundation*
*Completed: 2026-06-10*
