---
phase: 01-foundation
plan: 02
subsystem: layout-shell
tags: [header, nav, mobile, accessibility, client-component, tailwind-v4]
requires:
  - "components/ui/ButtonPrimary.tsx (orange CTA, from plan 01-01)"
  - "app/layout.tsx (imports { Header }, from plan 01-01 — unchanged)"
provides:
  - "components/layout/Header.tsx (sticky client header: logo, desktop nav, mobile hamburger menu, CTA, scroll shadow)"
affects:
  - "Every page (Header renders in RootLayout on all routes)"
tech-stack:
  added: []
  patterns:
    - "RESEARCH Pattern 3 — sticky header scroll-shadow + hamburger toggle"
    - "Tailwind v4 client-component caveat — hardcoded hex / inline style, no CSS-var arbitrary classes"
    - "Pitfall 6 — close mobile menu on [pathname] change (App Router soft-nav state persistence)"
key-files:
  created: []
  modified:
    - "components/layout/Header.tsx (replaced plan-01 stub with full implementation)"
decisions:
  - "Reused ButtonPrimary for both desktop and mobile CTA instead of inlining the button (plan interfaces + key_links), keeping a single CTA contract"
  - "Hamburger button shell + menuOpen state landed in Task 1 (uses Menu/X icons → satisfies Task 1 lucide-react acceptance check); Task 2 added the dropdown panel, Escape + route-change effects, and focus styling"
  - "Focus ring via Tailwind focus-visible:outline-* with hardcoded #F26522 (CSS-var focus pseudo cannot be expressed in inline style under the v4 client-component caveat)"
metrics:
  duration: "~12 min"
  completed: 2026-06-09
  tasks: 2
  files-changed: 1
---

# Phase 1 Plan 2: Sticky Header Summary

Replaced the plan-01 Header stub with a production `'use client'` sticky header: text logo, four Russian desktop nav links with hover/active states, an orange `ButtonPrimary` CTA, a scroll-triggered box shadow, and an accessible 44px mobile hamburger that toggles a full-width navy dropdown auto-closing on route change and Escape.

## What Was Built

- **Sticky header** — `sticky top-0 z-50`, navy `#0F2A47` background, `h-[60px] md:h-[72px]`, `transition-shadow`; box shadow `0 2px 8px rgba(0,0,0,0.3)` applied only when `scrolled` (passive `scrollY > 8` listener, cleaned up on unmount).
- **Desktop nav** (`hidden md:flex`, `aria-label="Основная навигация"`) — `NAV_LINKS` const maps the exact Copywriting Contract pairs: `/`→Главная, `/catalog`→Каталог техники, `/about`→О компании, `/contacts`→Контакты. Default `rgba(255,255,255,0.8)`, hover `#FFFFFF` (inline event handlers), active link (`pathname === href`) gets `#FFFFFF` + 2px `#F26522` bottom border.
- **Desktop CTA** — `<ButtonPrimary>Оставить заявку</ButtonPrimary>` inside `hidden md:block`.
- **Mobile hamburger** — `md:hidden`, exactly `w-11 h-11` (44px WCAG 2.5.5), white icon, renders `<Menu>`/`<X>` by `menuOpen`; `aria-label` toggles "Открыть меню"/"Закрыть меню", with `aria-expanded` and `aria-controls="mobile-menu"`.
- **Mobile dropdown** — renders only when `menuOpen`: `id="mobile-menu"`, `md:hidden absolute top-full left-0 right-0`, navy background, `<nav aria-label="Мобильная навигация">` with stacked links (`py-3` ≥44px tap height, close menu onClick) followed by a full-width `ButtonPrimary` CTA.
- **Auto-close effects** — `useEffect` on `[pathname]` closes the menu on route change (Pitfall 6); `useEffect` on `[menuOpen]` closes on Escape with listener cleanup.
- **Keyboard focus** — `focus-visible:outline-2 focus-visible:outline-[#F26522]` (offset 2px) on desktop nav links, mobile nav links, and the hamburger button.

## Color Reservation

`#F26522` (orange) is used by exactly two things — the `ButtonPrimary` CTA and the active-nav bottom border. No other element uses orange (UI-SPEC §Color reservation rule honored).

## Verification

- Task 1 automated string check: PASS (`'use client'` + `sticky` + `z-50` + `Каталог техники` + `Оставить заявку` + `lucide-react`).
- Task 2 automated string check: PASS (`w-11` + `h-11` + `Открыть меню` + `Закрыть меню` + `aria-expanded` + `mobile-menu` + `pathname`).
- `npm run build` exits 0 — compiled successfully (1000ms), lint + type checks pass, all 5 static pages generated. Home route First Load JS 102 kB.
- `app/layout.tsx` NOT modified (last touched by plan 01-01 commit `b033efe`); both plan commits touched only `components/layout/Header.tsx`.

Manual responsive verification (1280px vs 375px, scroll shadow, link/Escape close) is deferred to the human/UI-checker — the build-time contract and all UI-SPEC string/structure criteria are satisfied.

## Deviations from Plan

**1. [Rule 2 — Accessibility correctness] Focus ring expressed via Tailwind `focus-visible:` utilities**
- **Found during:** Task 2 (Nav Link States — Focus requires outline 2px solid `#F26522`, offset 2px).
- **Issue:** The Tailwind v4 client-component caveat forbids CSS-var arbitrary classes, and a `:focus-visible` outline cannot be set through inline `style` (no pseudo-class in inline styles).
- **Fix:** Used `focus-visible:outline-2 focus-visible:outline-[#F26522]` (hardcoded hex arbitrary value, the sanctioned fallback) plus inline `outlineOffset: '2px'` on nav links; added a matching `focus-visible` ring + offset on the hamburger button.
- **Files modified:** components/layout/Header.tsx
- **Commit:** 2ed48ba

**2. [Sequencing] Hamburger button shell delivered in Task 1**
- **Reason:** Task 1's own automated verify requires `lucide-react` in the file, and the `Menu`/`X` imports are unused (build/lint failure) without a consuming element. The hamburger button + `menuOpen` state were therefore added in Task 1's commit so both icons are consumed and Task 1 builds cleanly; Task 2 added the dropdown panel, Escape + route-change effects, and focus styling that the state drives. No functional change to the plan's intent — both tasks remain individually committed.
- **Commits:** 8161659 (Task 1), 2ed48ba (Task 2)

## Known Stubs

- **Logo** renders the text placeholder `[Логотип]` — intentional for Phase 1 per UI-SPEC §Header Structure ("text-based for Phase 1"); a real logo/image is a later content-pass concern (RESEARCH Open Questions resolution). Not a blocker for this plan's goal.

## Self-Check: PASSED

- FOUND: components/layout/Header.tsx
- FOUND commit: 8161659 (feat 01-02 Task 1)
- FOUND commit: 2ed48ba (feat 01-02 Task 2)
- `npm run build` exit 0
