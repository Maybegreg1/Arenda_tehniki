---
phase: 01-foundation
plan: 01
subsystem: foundation
tags: [scaffold, nextjs15, tailwind-v4, design-tokens, layout-shell, russian-locale]
requires: []
provides:
  - "Next.js 15.3 App Router + TypeScript + Tailwind v4 buildable project"
  - "globals.css design tokens (8 colors + Inter) as @theme utilities AND :root CSS vars"
  - "RootLayout shell: lang=ru, Inter cyrillic, Header + children + Footer (FINAL wiring)"
  - "ButtonPrimary CTA component (UI-SPEC Primary CTA contract)"
  - "Header stub (client) and Footer stub (server) — replaced verbatim by plans 02/03"
affects:
  - "Plan 01-02 (Header) replaces components/layout/Header.tsx only"
  - "Plan 01-03 (Footer) replaces components/layout/Footer.tsx only"
  - "Every later phase consumes the layout container + design tokens"
tech-stack:
  added:
    - "next 15.3.9"
    - "react 19 / react-dom 19"
    - "tailwindcss 4.x"
    - "@tailwindcss/postcss 4.x"
    - "postcss 8.5.x"
    - "lucide-react 1.17.x"
    - "typescript 5 / eslint 9"
  patterns:
    - "Tailwind v4 dual-token strategy: @theme inline (utilities) + :root (CSS vars)"
    - "next/font/google Inter with cyrillic subset + display swap, applied to <html>"
    - "Hardcoded hex / inline style handlers for client-component colors (Tailwind v4 caveat)"
    - "CSS-first config — no tailwind.config.js (v4 ignores it)"
key-files:
  created:
    - "postcss.config.mjs"
    - "app/globals.css"
    - "app/layout.tsx"
    - "app/page.tsx"
    - "components/ui/ButtonPrimary.tsx"
    - "components/layout/Header.tsx"
    - "components/layout/Footer.tsx"
    - "package.json / package-lock.json / tsconfig.json / next.config.ts / eslint.config.mjs"
  modified: []
decisions:
  - "Scaffold via temp subfolder then move up — create-next-app rejects the Cyrillic dir name as an npm package name"
  - "Keep next pinned at 15.3.9 (plan requirement); did NOT run npm audit fix --force (would upgrade to 15.5.x, outside spec)"
  - "Removed scaffold page.module.css as dead code after replacing page.tsx"
metrics:
  duration: "~6 min"
  completed: "2026-06-09"
  tasks: 3
  files: 12
---

# Phase 1 Plan 01: Foundation Scaffold + Layout Shell Summary

Greenfield Next.js 15.3 App Router project scaffolded with Tailwind v4 (CSS-first dual-token
strategy), a Russian-locale root layout (lang=ru, Inter cyrillic, exact Russian metadata title)
composing Header + children + Footer, a reusable orange ButtonPrimary CTA, and a placeholder home
page — production build green and ready for plans 02 (Header) and 03 (Footer) to drop in.

## What Was Built

- **Task 1 — Scaffold + tooling** (`3d88248`): `create-next-app@next-15-3` (Next 15.3.9, TS, ESLint,
  flat `app/`, `@/*` alias) merged into the existing repo; Tailwind v4 stack
  (`tailwindcss`, `@tailwindcss/postcss`, `postcss`) + `lucide-react` installed; `postcss.config.mjs`
  wires the v4 plugin. No `tailwind.config.*` created (v4 anti-pattern).
- **Task 2 — Design tokens** (`96e92db`): `app/globals.css` rewritten to `@import "tailwindcss"`
  with the dual `@theme inline` + `:root` declaration of all 8 UI-SPEC color tokens
  (`--color-accent: #F26522`, `--color-primary: #0F2A47`, …) plus `--font-sans: var(--font-inter)`
  and `--font-inter`. No legacy `@tailwind base` directives.
- **Task 3 — Layout shell + components** (`b033efe`): `app/layout.tsx` (Inter cyrillic+swap,
  `lang="ru"`, Russian title `Аренда строительной техники — краны, буровые установки`,
  Header/children/Footer FINAL wiring), `ButtonPrimary.tsx` (`'use client'`, #F26522 → #D4541A hover
  via inline handlers, 52/48px responsive, 160px min-width), Header stub (`'use client'`), Footer
  stub (server component), and placeholder `app/page.tsx` inside the `max-w-[1200px]` container with
  a `ButtonPrimary`.

## Verification Results

- `npx tsc --noEmit` → exit 0 (Task 1).
- Task 1 / Task 2 automated node assertion scripts → PASSED.
- `npm run build` → **exit 0**, no type or lint errors. Routes prerendered statically (`/`, `/_not-found`).
- Layout assertion (lang=ru + cyrillic subset + exact Russian title) → PASSED.
- Component assertions (ButtonPrimary `'use client'` + #F26522 + #D4541A + export; Header `'use client'`
  + export; Footer no client directive + export; page `max-w-[1200px]` + `px-4 md:px-8`) → all PASSED.
- Preserved non-code folders verified intact post-scaffold: `.planning/`, `CLAUDE.md`, `brief/`,
  and the Cyrillic Obsidian vault `Хранилище Obsidian/`.

## Deviations from Plan

### Adaptations (no scope change)

**1. [Rule 3 — Blocking issue] Scaffold via temp subfolder, then move files up**
- **Found during:** Task 1
- **Issue:** `create-next-app . ` derives the npm package name from the directory name; the Cyrillic
  project folder name `Аренда техники` violates npm naming rules (capitals/non-URL-safe), aborting the
  scaffold. The plan's literal `create-next-app ... .` command could not run.
- **Fix:** Scaffolded into a temp `arenda-scaffold/` subfolder (valid npm name) with
  `--no-turbopack --skip-install`, then moved all files (incl. dotfiles) to the project root and
  removed the temp folder. Net result is identical to an in-place scaffold; `package.json` `name` is
  `arenda-scaffold` (private, harmless).
- **Also added (vs. the bare plan command):** `--no-turbopack` and `--skip-install` flags to keep the
  CLI fully non-interactive (it prompts for Turbopack otherwise) and to control install ordering.
- **Files:** all scaffold files; **Commit:** `3d88248`

**2. [Rule 3 — Cleanup] Removed orphaned `app/page.module.css`**
- **Found during:** Task 3
- **Issue:** Replacing the scaffold `page.tsx` left its `page.module.css` as dead code.
- **Fix:** Deleted the file (never tracked by git, so no commit deletion). **Commit:** `b033efe`

### Architectural note (NOT auto-fixed — Rule 4 / version pin)

**npm audit reports advisories against `next@15.3.9` + transitive `postcss`.**
`npm audit fix --force` would upgrade `next` to 15.5.19, **outside the plan's mandated 15.3.x range**
and the success criteria. Per Rule 4 (version/architecture change) and the plan's threat model
(T-01-SC: packages dispositioned `mitigate`; Phase 1 has no input surface — no forms, auth, image
remote patterns, or middleware in use), these framework-level advisories are **not** introduced by
this plan's code and were intentionally **not** force-upgraded. Flagged here for the verifier; a
controlled `next` minor bump is a candidate for a later phase once the version pin is relaxed.

## Authentication Gates

None — no auth, secrets, or external services in Phase 1.

## Known Stubs

Intentional, contract-stable stubs — both are FINAL wired into `app/layout.tsx` and replaced verbatim
(file-for-file) by their own plans; `layout.tsx` does not change again:

| Stub | File | Resolved by |
|------|------|-------------|
| `Header` placeholder (`[Header]`) | `components/layout/Header.tsx` | Plan 01-02 |
| `Footer` placeholder (`[Footer]`) | `components/layout/Footer.tsx` | Plan 01-03 |

The placeholder home `app/page.tsx` is expected Phase-1 scaffolding (real hero/sections arrive in
later phases) and does not block the plan goal (a buildable shell that renders).

## Self-Check: PASSED

- Files verified present: `postcss.config.mjs`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`,
  `components/ui/ButtonPrimary.tsx`, `components/layout/Header.tsx`, `components/layout/Footer.tsx`.
- Commits verified in `git log`: `3d88248`, `96e92db`, `b033efe`.
- Preserved: `.planning/`, `CLAUDE.md`, `brief/`, `Хранилище Obsidian/`. STATE.md / ROADMAP.md untouched.
