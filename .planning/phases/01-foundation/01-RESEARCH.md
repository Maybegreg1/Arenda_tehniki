# Phase 1: Foundation — Research

**Researched:** 2026-06-09
**Domain:** Next.js App Router + Tailwind v4 + TypeScript — project scaffold, design system, layout shell
**Confidence:** HIGH

---

## Summary

Phase 1 scaffolds the entire project from zero and builds the responsive layout shell (Header +
Footer + container grid) that every subsequent phase depends on. The technology choices are fully
locked (Next.js 15 App Router + TypeScript + Tailwind v4 + lucide-react + Inter), so research
focuses on the exact current setup steps, the Tailwind v4 CSS-variable pitfall, Inter Cyrillic font
wiring, the sticky-header hamburger pattern, and how to express the UI-SPEC design tokens in globals.css.

A directly applicable reference exists in the repository at
`C:\Users\user\Desktop\AGARU\` — a production Next.js 15 + Tailwind v4 project with identical stack,
Russian locale, and a working Nav/Footer implementation. Its patterns (especially globals.css dual
`@theme` + `:root` strategy and scroll-triggered header) are verified working and should be
followed closely.

**Primary recommendation:** Scaffold with `npx create-next-app@"next-15-3"` (pins Next.js 15.3.9
stable), then install Tailwind v4 manually with `npm install -D tailwindcss @tailwindcss/postcss`.
Use `@theme inline` + `:root` dual-declaration in globals.css so tokens work as both Tailwind
utilities AND resolving CSS vars in client components.

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TECH-03 | Сайт адаптирован для мобильных устройств | Tailwind responsive breakpoints (375px mobile, 1280px desktop via `md:` prefix), sticky Header with hamburger, responsive Footer grid |
</phase_requirements>

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Layout shell (Header + Footer + container) | Frontend Server (RSC) | Client (interactivity) | Static markup is Server Components; only hamburger toggle and scroll detection need `'use client'` |
| Responsive container grid | Frontend Server (RSC) | — | Pure CSS/Tailwind, no runtime state |
| Sticky header scroll shadow | Client (Browser) | — | Requires `useEffect` + `addEventListener('scroll')` — must be `'use client'` |
| Mobile hamburger menu open/close | Client (Browser) | — | `useState` toggle + aria-expanded — must be `'use client'` |
| Design token definitions (`@theme`) | CDN / Static (build) | — | Tailwind resolves tokens at build time into CSS |
| Inter font loading | Frontend Server (SSR) | — | `next/font/google` self-hosts at build time, injects `<link preload>` in `<head>` |
| Page title / metadata | Frontend Server (RSC) | — | `export const metadata` in `app/layout.tsx` — server only |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 15.3.9 | React framework, App Router, Server Actions | Locked by project decision; 15.3.x is latest stable (16.x is preview) [VERIFIED: npm registry] |
| react | 19.1.0 | UI runtime | Bundled with Next.js 15 [VERIFIED: npm registry] |
| react-dom | 19.1.0 | DOM renderer | Bundled with Next.js 15 [VERIFIED: npm registry] |
| typescript | ^5 (latest 6.0.3) | Static typing | Locked by project decision [VERIFIED: npm registry] |
| tailwindcss | 4.3.0 | Utility CSS framework | Locked by project decision; v4 latest [VERIFIED: npm registry] |
| @tailwindcss/postcss | 4.3.0 | PostCSS plugin for Tailwind v4 | Required for Next.js + Tailwind v4; replaces `postcss-import` [VERIFIED: tailwindcss.com] |
| postcss | 8.5.15 | CSS transformation pipeline | Peer dependency of @tailwindcss/postcss [VERIFIED: npm registry] |
| lucide-react | 1.17.0 | Tree-shakable SVG icon set | Locked by project decision; zero runtime overhead [VERIFIED: npm registry] |

### Supporting (Phase 1 only — no shadcn, no form libs yet)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| eslint | ^9 | Linting | Default with create-next-app; catches errors early |
| eslint-config-next | 15.x | Next.js ESLint rules | Paired automatically |
| sharp | ^0.34 | Next.js image optimisation | Peer dep; install to silence Next.js warning |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `next/font/google` | `@fontsource/inter` | next/font self-hosts at build, generates `<link preload>`, zero Google request. Prefer next/font. |
| Tailwind v4 `@theme` tokens | Separate design tokens file (JS) | CSS-first is simpler, co-located, and works with HMR. JS config is Tailwind v3 pattern. |
| Custom hamburger (useState) | Radix UI Sheet | Phase 1 is no-shadcn per UI-SPEC. Custom pattern is simpler. Radix can be added in Phase 2+ if needed. |

**Installation (manual, after create-next-app):**
```bash
# Tailwind v4 — NOT bundled by create-next-app@15 by default
npm install -D tailwindcss @tailwindcss/postcss postcss

# lucide-react
npm install lucide-react
```

---

## Package Legitimacy Audit

> slopcheck installation was denied by the sandbox classifier. All packages below are verified
> via npm registry (`npm view`) and official documentation only.

| Package | Registry | Existence | Source Repo | Confidence | Disposition |
|---------|----------|-----------|-------------|------------|-------------|
| next | npm | confirmed 15.3.9 | github.com/vercel/next.js | [VERIFIED: npm registry + nextjs.org] | Approved |
| tailwindcss | npm | confirmed 4.3.0 | github.com/tailwindlabs/tailwindcss | [VERIFIED: npm registry + tailwindcss.com] | Approved |
| @tailwindcss/postcss | npm | confirmed 4.3.0 | github.com/tailwindlabs/tailwindcss | [VERIFIED: npm registry + tailwindcss.com] | Approved |
| lucide-react | npm | confirmed 1.17.0 | github.com/lucide-icons/lucide | [VERIFIED: npm registry] | Approved |
| postcss | npm | confirmed 8.5.15 | github.com/postcss/postcss | [VERIFIED: npm registry] | Approved |

**Packages removed due to slopcheck verdict:** none
**Packages flagged as suspicious:** none

*slopcheck was unavailable at research time (sandbox restriction). All packages verified against
official registry and official documentation sources; all are long-lived (3+ years) projects with
millions of weekly downloads.*

---

## Architecture Patterns

### System Architecture Diagram

```
Browser request
       │
       ▼
┌──────────────────────────────────────┐
│  Next.js App Router (SSR / RSC)       │
│                                       │
│  app/layout.tsx  (Server Component)   │
│  ├── Inter font injected into <html>  │
│  ├── Metadata (charset, viewport)     │
│  ├── globals.css imported             │
│  ├── <Header />  ──────────────────┐  │
│  │     (Client Component)          │  │
│  │     useState: isOpen (hamburger)│  │
│  │     useEffect: scrollY shadow   │  │
│  ├── {children}  (page content)    │  │
│  └── <Footer />  (Server Component)│  │
└──────────────────────────────────────┘
       │
       ▼
 Build pipeline
 ┌─────────────────────────┐
 │  postcss.config.mjs      │
 │  @tailwindcss/postcss   │
 │   → scans *.tsx, *.ts   │
 │   → generates CSS       │
 │   → @theme tokens →     │
 │     utility classes     │
 └─────────────────────────┘
       │
       ▼
  Static output: HTML + CSS + JS bundles
  served to browser at any viewport
```

### Recommended Project Structure

```
.                              ← project root (no src/ dir for simplicity)
├── app/
│   ├── globals.css            ← @import "tailwindcss"; @theme inline { … }; :root { … }
│   ├── layout.tsx             ← RootLayout: Inter font, lang="ru", Header + children + Footer
│   ├── page.tsx               ← Placeholder home page (Phase 1 shell)
│   └── favicon.ico
├── components/
│   ├── layout/
│   │   ├── Header.tsx         ← 'use client' — sticky nav, hamburger, scroll shadow
│   │   └── Footer.tsx         ← Server Component — 3-col desktop / stacked mobile
│   └── ui/
│       └── ButtonPrimary.tsx  ← Reusable CTA button component
├── public/                    ← static assets (logo SVG if added later)
├── postcss.config.mjs         ← @tailwindcss/postcss plugin
├── tsconfig.json              ← paths: "@/*" → "./*"
├── next.config.ts
└── package.json
```

**Why no `src/` directory:** AGARU reference project works without it; simpler structure for a
lean B2B site with no large feature sub-trees.

### Pattern 1: Tailwind v4 Design Token Declaration (Dual Strategy)

**What:** Define tokens in both `@theme inline` (makes Tailwind utility classes) and `:root`
(makes CSS variables resolve anywhere including client components).

**When to use:** Always in this project — the Tailwind v4 CSS-var pitfall means tokens declared
only in `@theme` don't resolve reliably in client components.

**Example (globals.css):**
```css
/* Source: AGARU reference project (verified working) + tailwindcss.com/docs/theme */
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter);

  /* Project palette */
  --color-primary:   #0F2A47;
  --color-secondary: #1A3A5C;
  --color-surface:   #F4F6F9;
  --color-accent:    #F26522;
  --color-text:      #1C2B3A;
  --color-muted:     #8899AA;
  --color-white:     #FFFFFF;
  --color-footer-bar: #0A1F38;
}

/* Same tokens as real CSS custom properties so var(--color-*) works in client components */
:root {
  --color-primary:   #0F2A47;
  --color-secondary: #1A3A5C;
  --color-surface:   #F4F6F9;
  --color-accent:    #F26522;
  --color-text:      #1C2B3A;
  --color-muted:     #8899AA;
  --color-white:     #FFFFFF;
  --color-footer-bar: #0A1F38;
  --font-inter:      'Inter', system-ui, sans-serif;
}
```

**Result:** `bg-primary` works as Tailwind utility, AND `var(--color-primary)` works inside
`style={{}}` in client components. Hardcoded hex (`bg-[#0F2A47]`) is the final fallback.

### Pattern 2: Inter Cyrillic Font in layout.tsx

**What:** `next/font/google` self-hosts Inter at build time — no Google request from browser.

**When to use:** Root layout only. The font is preloaded on all routes automatically.

```tsx
// Source: nextjs.org/docs/app/api-reference/components/font (lastUpdated: 2025-08-06)
import { Inter } from 'next/font/google'
import './globals.css'
import type { Metadata } from 'next'

const inter = Inter({
  subsets: ['latin', 'cyrillic'],   // cyrillic subset = ~15% extra size, required for Russian
  variable: '--font-inter',          // exposes as CSS var for @theme inline reference
  display: 'swap',                   // CLS prevention — fallback font until Inter loads
})

export const metadata: Metadata = {
  title: 'Аренда строительной техники — краны, буровые установки',
  description: 'Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // lang="ru" for Yandex indexing + screen readers
    // charset and viewport meta injected automatically by Next.js
    <html lang="ru" className={inter.variable}>
      <body className="font-sans antialiased bg-[#F4F6F9] text-[#1C2B3A]">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  )
}
```

**Note:** Apply `inter.variable` to `<html>`, not `.className`. The `variable` mode exposes
`--font-inter` as a CSS custom property on the element; `@theme inline { --font-sans: var(--font-inter) }`
then maps it to Tailwind's `font-sans` utility. [VERIFIED: nextjs.org/docs/app/api-reference/components/font]

### Pattern 3: Sticky Header — Scroll Shadow + Hamburger Menu

**What:** Client Component that adds box shadow on scroll and toggles mobile menu via useState.

**When to use:** Header component only — smallest possible `'use client'` surface.

```tsx
// Source: AGARU reference project pattern (verified working in prod)
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { href: '/',                label: 'Главная' },
  { href: '/catalog',         label: 'Каталог техники' },
  { href: '/about',           label: 'О компании' },
  { href: '/contacts',        label: 'Контакты' },
] as const

export function Header() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Close menu on route change
  useEffect(() => { setMenuOpen(false) }, [pathname])

  // Scroll shadow — passive listener for performance
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close on Escape key
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header
      className="sticky top-0 z-50 transition-shadow duration-300"
      style={{
        background: '#0F2A47',
        height: '72px',            // desktop; override to 60px at mobile via className
        boxShadow: scrolled ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
      }}
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 h-full flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="text-[20px] font-bold text-white">
          [Логотип]
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Основная навигация">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className="text-[14px] transition-colors duration-100"
                style={isActive
                  ? { color: '#FFFFFF', borderBottom: '2px solid #F26522', paddingBottom: '2px' }
                  : { color: 'rgba(255,255,255,0.8)' }
                }
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLAnchorElement).style.color = '#FFFFFF'
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.8)'
                }}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <button
            className="h-[52px] min-w-[160px] px-8 rounded-[6px] text-[16px] font-bold text-white cursor-pointer transition-colors duration-150"
            style={{ backgroundColor: '#F26522' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#D4541A' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#F26522' }}
          >
            Оставить заявку
          </button>
        </div>

        {/* Mobile hamburger — 44×44px touch target per WCAG 2.5.5 */}
        <button
          className="md:hidden flex items-center justify-center w-11 h-11"
          style={{ color: '#FFFFFF' }}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden absolute top-full left-0 right-0"
          style={{ background: '#0F2A47' }}
        >
          <nav className="flex flex-col px-4 py-4 gap-1" aria-label="Мобильная навигация">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="py-3 text-[16px]"
                style={{ color: 'rgba(255,255,255,0.8)' }}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
            <button
              className="mt-4 h-[48px] min-w-[160px] px-8 rounded-[6px] text-[16px] font-bold text-white"
              style={{ backgroundColor: '#F26522' }}
            >
              Оставить заявку
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
```

### Pattern 4: Footer (Server Component, 3-col → stacked)

**What:** Pure Server Component — no interactivity needed, so no `'use client'`.

```tsx
// Server Component — no 'use client' needed
import Link from 'next/link'

export function Footer() {
  return (
    <footer style={{ background: '#0F2A47' }}>
      {/* Main footer body */}
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-12 md:py-[48px]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* Col 1: Brand */}
          <div>
            <p className="text-[20px] font-bold text-white mb-2">[Название]</p>
            <p className="text-[14px]" style={{ color: '#8899AA' }}>
              Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии
            </p>
          </div>
          {/* Col 2: Nav */}
          <nav aria-label="Навигация в подвале">
            {/* nav links repeated */}
          </nav>
          {/* Col 3: Contacts + CTA */}
          <div>
            <button
              className="h-[52px] min-w-[160px] px-8 rounded-[6px] text-[16px] font-bold text-white"
              style={{ backgroundColor: '#F26522' }}
            >
              Оставить заявку
            </button>
          </div>
        </div>
      </div>
      {/* Copyright bar */}
      <div
        className="h-[40px] flex items-center"
        style={{ background: '#0A1F38', borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
          <p className="text-[14px]" style={{ color: '#8899AA' }}>
            © 2026 [Название компании]. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  )
}
```

### Anti-Patterns to Avoid

- **`bg-[--color-primary]` in client components:** Tailwind v4 CSS variable arbitrary syntax fails in client components. Use `bg-[#0F2A47]` or `style={{ background: '#0F2A47' }}` instead.
- **`bg-[--var]` in client components without `:root` declaration:** Breaks at runtime. Must declare vars in both `@theme inline` AND `:root` if you want to use `var(--color-*)` in `style={{}}`.
- **Making Header a Server Component:** Scroll detection and hamburger state require `useState` / `useEffect` — must be `'use client'`.
- **`tailwind.config.js` in a Tailwind v4 project:** v4 uses CSS-first `@theme`, not JS config. The file is not read.
- **Skipping the `postcss.config.mjs`:** Without `@tailwindcss/postcss` plugin, Next.js will not process Tailwind v4. The file is required.
- **`<html lang="en">` with Russian content:** Set `lang="ru"` in RootLayout for Yandex SEO and screen reader correctness.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Font self-hosting + subsetting + preload | Custom `@font-face` in CSS | `next/font/google` | Auto-optimises subsets, injects `<link preload>`, zero CLS, no Google request |
| Responsive breakpoints | Custom media queries | Tailwind `md:`, `lg:` prefixes | Tested, consistent, purged in prod |
| 44px touch targets | Manual padding math | `w-11 h-11` (44px = 11 × 4px in Tailwind 4px base) | WCAG 2.5.5 compliance without custom CSS |
| Scroll event passive listener | Raw addEventListener | `{ passive: true }` flag in useEffect | Prevents scroll jank on mobile browsers |

**Key insight:** In Tailwind v4, the default spacing scale is `4px`-based. `w-11` = 44px, exactly the WCAG minimum touch target. This alignment removes all magic-number guessing for touch targets.

---

## Common Pitfalls

### Pitfall 1: create-next-app Installs Tailwind v3, Not v4

**What goes wrong:** `npx create-next-app@latest --tailwind` defaults to Tailwind v3.4.x in
the stable release channel (15.x). Project requires v4.

**Why it happens:** Tailwind v4 was integrated into create-next-app as of Next.js 15.2, but
the `latest` dist-tag on npm is currently `16.3.0-preview.0` (preview/canary), while the last
stable 15.x (`next-15-3` dist-tag = 15.3.9) may still scaffold v3. The safest path is manual
Tailwind v4 install after scaffolding with `--no-tailwind`.

**How to avoid:** Scaffold without Tailwind flag, then install Tailwind v4 manually:
```bash
npx create-next-app@"next-15-3" . --typescript --eslint --app --no-tailwind --import-alias "@/*"
npm install -D tailwindcss @tailwindcss/postcss
```
Then manually create `postcss.config.mjs` and add `@import "tailwindcss"` to `app/globals.css`.

**Warning signs:** If `package.json` shows `"tailwindcss": "^3"` after scaffolding — wrong version.

### Pitfall 2: CSS Variable Arbitrary Syntax Fails in Client Components

**What goes wrong:** `className="bg-[--color-primary]"` in a `'use client'` component renders
no background color — class is written but the variable doesn't resolve.

**Why it happens:** Tailwind v4 generates scoped CSS for `@theme` variables. The scoping works
in Server Components where the cascade is predictable, but fails in React client-hydrated trees.
[VERIFIED via AGARU production experience + UI-SPEC explicit warning]

**How to avoid:** Three safe approaches, in order of preference:
1. Hardcoded hex arbitrary class: `className="bg-[#0F2A47]"` — zero ambiguity, Tailwind purges correctly
2. Inline style: `style={{ backgroundColor: '#0F2A47' }}` — required for hover states anyway
3. Dual `@theme inline` + `:root` declaration — lets `var(--color-primary)` resolve inside `style={{}}`

**Warning signs:** Element renders in dev but looks wrong / missing bg in prod build. Or color
works in the Server Component tree but not in the client component.

### Pitfall 3: Missing `postcss.config.mjs` → Tailwind Classes Not Applied

**What goes wrong:** `@import "tailwindcss"` in globals.css does nothing; no utility classes work.

**Why it happens:** Tailwind v4 uses `@tailwindcss/postcss` plugin, not the old `tailwindcss`
PostCSS plugin. Without `postcss.config.mjs` containing the right plugin, Next.js processes CSS
without Tailwind.

**How to avoid:** Always create `postcss.config.mjs` in the project root:
```javascript
// Source: tailwindcss.com/docs/guides/nextjs (verified 2026-06-09)
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
export default config
```

**Warning signs:** Dev server starts without error, but all `bg-*`, `text-*`, `flex` etc classes
produce no visible effect. `npm run build` may show no CSS generation output.

### Pitfall 4: `font-display: swap` CLS on Inter

**What goes wrong:** Without `display: 'swap'`, the browser may block rendering until Inter
loads, causing delayed text display or invisible text flash.

**Why it happens:** Default `font-display` is `auto`, which can cause FOIT (Flash of Invisible Text).

**How to avoid:** Always pass `display: 'swap'` to the `Inter()` call in layout.tsx.
next/font handles the `font-display` descriptor automatically when this option is set.
[VERIFIED: nextjs.org/docs/app/api-reference/components/font]

### Pitfall 5: `lang="en"` Left as Default

**What goes wrong:** Yandex ranks Russian-language pages lower when `lang` doesn't match content.
Screen readers announce content in wrong language.

**Why it happens:** `create-next-app` scaffolds `<html lang="en">` by default.

**How to avoid:** Immediately set `lang="ru"` in `app/layout.tsx` after scaffolding.

### Pitfall 6: Hamburger State Not Cleared on Route Change

**What goes wrong:** User taps a nav link in mobile menu, menu closes visually (new page renders)
but state remains `open=true`, causing menu to flash open on next render.

**Why it happens:** React state persists across soft navigations in Next.js App Router if component
stays mounted (which layout.tsx components do).

**How to avoid:** Add `useEffect(() => { setMenuOpen(false) }, [pathname])` pattern (same as
AGARU reference) to close menu whenever the route changes.
[VERIFIED: AGARU production code]

---

## Code Examples

### Scaffold Command (Exact)

```bash
# Source: nextjs.org/docs/app/api-reference/cli/create-next-app (verified 2026-06-09)
# Pin to stable 15.x, skip Tailwind (install v4 manually), no src/ dir
npx create-next-app@"next-15-3" . \
  --typescript \
  --eslint \
  --app \
  --no-tailwind \
  --import-alias "@/*"

# Then install Tailwind v4 stack
npm install -D tailwindcss @tailwindcss/postcss
npm install lucide-react
```

### postcss.config.mjs (Exact)

```javascript
// Source: tailwindcss.com/docs/guides/nextjs (verified 2026-06-09)
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
export default config
```

### Layout Container (Reuse on every section wrapper)

```tsx
// Mobile: 16px horizontal padding; Desktop: max 1200px centered, 32px padding
// Source: UI-SPEC §Layout Shell / Page Grid
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
  {/* section content */}
</div>
```

### Responsive Verification Commands

```bash
# Dev server — then test in browser DevTools device toolbar
npm run dev
# Verify at exactly 375px (iPhone SE) and 1280px (desktop)
# Chrome DevTools: F12 → Toggle device toolbar → enter 375 or 1280

# Production build verification
npm run build && npm run start
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `tailwind.config.js` for theme | CSS-first `@theme` in globals.css | Tailwind v4.0 (Jan 2025) | No JS config file needed; tokens are real CSS vars |
| `PostCSS tailwindcss` plugin | `@tailwindcss/postcss` plugin | Tailwind v4.0 | Different package name — easy to mix up |
| `content: []` array in config | Automatic content detection | Tailwind v4.0 | No need to specify file paths |
| `next/head` + `<title>` tag | `export const metadata` in layout/page | Next.js App Router | `next/head` is Pages Router only |
| Google Fonts `<link>` in `<head>` | `next/font/google` | Next.js 13+ | Self-hosted, preloaded, no layout shift |

**Deprecated/outdated:**
- `tailwind.config.js`: Not read in v4 projects — will silently do nothing if left from v3
- `@tailwind base; @tailwind components; @tailwind utilities;` directives: Replaced by `@import "tailwindcss"` in v4
- `next/head`: Pages Router only — do not use in App Router

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | create-next-app@"next-15-3" does NOT install Tailwind v4 by default — requires manual install | Pitfall 1, Scaffold Command | If it does install v4, executor gets duplicate dependencies; easily fixed by checking package.json |
| A2 | Next.js 15.3.9 is the latest stable version (vs 16.x preview) | Standard Stack | If 15.x introduces breaking changes during phase, would need version bump |

**Note:** Core claims about Tailwind v4 CSS-var pitfall and font setup are VERIFIED against
official docs and AGARU production code.

---

## Open Questions (RESOLVED)

1. **Company name for logo/copyright copy**
   - What we know: UI-SPEC uses `[Название компании]` placeholder
   - What's unclear: Whether the executor should use a placeholder or request the real name
   - RESOLVED: Use placeholder `[Название]` in Phase 1; real name entered in Phase 4 content pass. The plans implement the placeholder directly.

2. **create-next-app Tailwind version behaviour on this machine**
   - What we know: npm reports `latest` tag = 16.3.0-preview.0; stable 15.x is 15.3.9
   - What's unclear: Whether `npx create-next-app@"next-15-3"` scaffolds Tailwind v3 or v4
   - RESOLVED: Always scaffold with `--no-tailwind` and install Tailwind v4 manually — eliminates the uncertainty entirely. Plan 01-01 Task 1 hardcodes this `--no-tailwind` scaffold path.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js runtime | ✓ | v26.2.0 | — |
| npm | Package management | ✓ | 11.13.0 | — |
| next | App framework | ✗ (not installed yet) | — | Run `npx create-next-app` |
| tailwindcss | CSS framework | ✗ (not installed yet) | — | Run `npm install -D tailwindcss @tailwindcss/postcss` |
| lucide-react | Icons | ✗ (not installed yet) | — | Run `npm install lucide-react` |

**Missing dependencies with no fallback:** none (all are installable via npm)

**Node.js version check:** v26.2.0 exceeds the minimum requirement of Node.js 20.9 for Next.js 15.
[VERIFIED: nextjs.org/docs/app/getting-started/installation]

---

## Security Domain

> ASVS categories applicable to Phase 1 (layout shell only — no forms, no auth, no data):

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | Not applicable — no auth in Phase 1 |
| V3 Session Management | No | Not applicable — no sessions in Phase 1 |
| V4 Access Control | No | Not applicable — all pages public |
| V5 Input Validation | No | Not applicable — no user input in Phase 1 |
| V6 Cryptography | No | Not applicable |

**Phase 1-specific security notes:**
- No hardcoded secrets in this phase — no API keys, no credentials
- `lang="ru"` prevents screen-reader locale confusion
- `next/font/google` eliminates the CDN privacy concern of loading fonts from Google servers
- No `console.log` in components (code review checklist)

---

## Sources

### Primary (HIGH confidence)
- `nextjs.org/docs/app/getting-started/installation` — create-next-app flags, project structure, Node.js minimum
- `nextjs.org/docs/app/api-reference/components/font` — Inter font setup, Cyrillic subset, display swap (lastUpdated: 2025-08-06)
- `nextjs.org/docs/app/getting-started/css` — Tailwind v4 install steps for Next.js (lastUpdated: 2026-03-20)
- `tailwindcss.com/docs/guides/nextjs` — Tailwind v4 + Next.js canonical install (v4.3)
- `tailwindcss.com/docs/theme` — `@theme` and `@theme inline` directive syntax
- `nextjs.org/docs/app/getting-started/metadata-and-og-images` — charset/viewport auto-injection, `export const metadata`
- AGARU reference project (`C:\Users\user\Desktop\AGARU\`) — verified working production code for identical stack (Tailwind v4 + Next.js 15 + Russian locale + Nav/Footer patterns)

### Secondary (MEDIUM confidence)
- `github.com/vercel/next.js/discussions/75320` — confirmation that Tailwind v4 support landed in Next.js 15.2
- `tailwindcss.com/blog/tailwindcss-v4` — v4 feature summary (CSS-first config, auto content detection)

### Tertiary (LOW confidence)
- Multiple blog posts (Medium, DEV.to) corroborating Tailwind v4 setup steps — used for cross-verification only

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages verified via npm registry and official docs
- Architecture: HIGH — patterns taken directly from AGARU working production codebase
- Pitfalls: HIGH — CSS-var pitfall verified in production (AGARU) and in official Tailwind docs; scaffold pitfall verified via npm dist-tags

**Research date:** 2026-06-09
**Valid until:** 2026-09-09 (stable stack; Tailwind v4 minor versions safe; Next.js 15.x LTS track)
