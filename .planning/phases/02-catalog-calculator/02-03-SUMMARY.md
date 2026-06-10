---
phase: "02-catalog-calculator"
plan: "03"
subsystem: "catalog"
tags: ["ssg", "detail-page", "metadata", "next15", "server-component"]
dependency_graph:
  requires: ["02-01"]
  provides: ["app/catalog/[slug]/page.tsx", "static-detail-pages"]
  affects: ["seo-groundwork", "lead-form-cta"]
tech_stack:
  added: []
  patterns:
    - "generateStaticParams for SSG dynamic routes"
    - "generateMetadata for per-unit SEO metadata"
    - "notFound() for unknown slugs (404 gate)"
    - "Next 15 async params: await params"
    - "trusted-slug href (T-02-06 mitigation)"
key_files:
  created:
    - "app/catalog/[slug]/page.tsx"
  modified: []
decisions:
  - "Next 15 async params pattern: type Props = { params: Promise<{ slug }> } + await params used in both generateMetadata and default export"
  - "item.slug (trusted dataset) used in CTA href instead of raw URL params.slug — prevents T-02-06 reflected injection"
  - "Spec table row stripe: index % 2 === 0 → #EEF1F5 (odd rows #FFFFFF) — matches UI-SPEC §Equipment Detail Page"
metrics:
  duration: "90s"
  completed: "2026-06-10"
  tasks_completed: 1
  files_created: 1
  files_modified: 0
---

# Phase 2 Plan 3: Equipment Detail Page Summary

**One-liner:** SSG detail pages for all 6 equipment units with Next.js 15 async params, per-unit SEO metadata, and slug-integrity CTA href.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Динамическая detail-страница /catalog/[slug] — SSG + метаданные + 404 | 8b330f2 | app/catalog/[slug]/page.tsx |

## What Was Built

`app/catalog/[slug]/page.tsx` — a server component that:

- Pre-renders static pages for all 6 equipment units via `generateStaticParams` (EQUIPMENT.map)
- Returns per-unit `title` and `description` via `generateMetadata` (SEO groundwork for TECH-01)
- Calls `notFound()` for any slug not in the EQUIPMENT dataset (T-02-05 mitigation)
- Renders breadcrumb (`/catalog` → item.name), h1, 16:9 image, price block, spec table, description
- Two-column layout on desktop (55% image / 45% specs), stacked on mobile
- CTA `ButtonPrimary href="/#request?equipment=${item.slug}&months=1"` using trusted item.slug (T-02-06 mitigation)
- Spec table with alternating row backgrounds (#EEF1F5 / #FFFFFF) per UI-SPEC
- All colours hardcoded hex (Tailwind v4 caveat — no `var(--color-*)`)
- videoUrl and pdfUrl fields intentionally not rendered (D-11)

## Acceptance Criteria Verification

- [x] `generateStaticParams` exports using `EQUIPMENT.map`
- [x] `generateMetadata` returns unique `title` with `item.name`
- [x] `notFound()` called when item not found
- [x] `params` typed as `Promise<{ slug: string }>`, `await params` used (Next 15)
- [x] `href="/#request?equipment=${item.slug}&months=1"` in ButtonPrimary
- [x] Breadcrumb with `<Link href="/catalog">` and spec table from `item.specs`
- [x] No references to `item.videoUrl` / `item.pdfUrl` in rendered output
- [x] No `var(--color` substring in file
- [x] `npm run build` successfully pre-renders `/catalog/[slug]` for all 6 slugs

## Deviations from Plan

None — plan executed exactly as written.

## Threat Flags

None. All identified threats (T-02-05, T-02-06) are mitigated as planned:
- T-02-05: arbitrary slugs → notFound() (no content rendered)
- T-02-06: item.slug from trusted EQUIPMENT dataset used in href (not raw URL param)

## Known Stubs

None — all fields rendered from real EQUIPMENT data, no placeholder values flowing to UI.

## Self-Check: PASSED

- [x] `app/catalog/[slug]/page.tsx` exists and contains all required exports
- [x] Commit 8b330f2 verified in git log
- [x] `npm run build` output confirmed: `● /catalog/[slug]` with 6 static paths (sany-500, bauer-bg-24-plus, sany-280, bauer-bg-24, komatsu-pc-270-7, bulldozer-ty-160)
