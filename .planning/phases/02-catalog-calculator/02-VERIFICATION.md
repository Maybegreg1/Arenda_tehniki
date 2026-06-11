---
phase: 02-catalog-calculator
verified: 2026-06-11T12:00:00Z
status: human_needed
score: 4/4 must-haves verified
overrides_applied: 2
overrides:
  - must_have: "Калькулятор рассчитывает стоимость по выбранным параметрам (единица техники × срок; оператор включён в цену)"
    reason: "Operator messaging removed sitewide per explicit user instruction (2026-06-11). Calculation logic (rate × months) is intact and correct. Only visible 'оператор' copy was removed, which does not affect the arithmetic or CALC-01 intent."
    accepted_by: "user"
    accepted_at: "2026-06-11T00:00:00Z"
  - must_have: "CALC-02 URL shape /#request?equipment=...&months=..."
    reason: "URL shape corrected per CR-01 code-review finding: buildRequestHref() in data/equipment.ts emits /?equipment={slug}&months={N}#request (query before fragment). This is the canonical correct form; the original plan's /#request?... was a real bug. The corrected shape satisfies CALC-02's intent that parameters reach the Phase-3 form."
    accepted_by: "user"
    accepted_at: "2026-06-11T00:00:00Z"
deferred:
  - truth: "From calculator and card the visitor can navigate to the request form (/#request anchor resolves)"
    addressed_in: "Phase 3"
    evidence: "Phase 3 goal: 'Каждый лид надёжно фиксируется'. Phase 3 builds the #request form section. The Phase-2 CTAs already emit the correct URL (?equipment=…&months=…#request); the destination page/anchor is Phase-3 scope."
  - truth: "/about and /contacts routes exist"
    addressed_in: "Phase 4"
    evidence: "Phase 4 goal: Trust & Content. 02-04-SUMMARY known stubs: '/about and /contacts header links target Phase-4 pages'. Not a Phase-2 gap."
human_verification:
  - test: "Открыть /catalog, проверить три группы в порядке Краны → Буровые установки → Спецтехника, карточки показывают фото (реальные Unsplash), характеристики и цену «от X ₽/мес»"
    expected: "Каждая группа имеет заголовок с иконкой и счётчиком единиц; карточки показывают фото, spec-список через dotted leader, Oswald-цену и два CTA"
    why_human: "Визуальный рендеринг, group-hover эффект и Tailwind v4 arbitrary-value классы нельзя верифицировать статически"
  - test: "Навести на карточку — появляется подъём -translate-y-1 и тень 0 18px 40px"
    expected: "CSS group-hover работает в серверном компоненте (нет JS-обработчиков)"
    why_human: "Hover поведение — только браузерная проверка"
  - test: "В калькуляторе: до выбора результат «— ₽», кнопка «Получить точную смету» показана aria-disabled. Выбрать KOMATSU PC-270-7, слайдер на 3 → результат 2 550 000 ₽, calc-note «3 месяца × 850 000 ₽/мес»"
    expected: "Математика: 850 000 × 3 = 2 550 000. Подсказка «За 3 мес. × 850 000 ₽/мес». CTA становится активной ссылкой."
    why_human: "Клиентская интерактивность — useState, слайдер, степпер — не верифицируется grep"
  - test: "Нажать «Получить точную смету» при выбранном KOMATSU + 3 мес — проверить URL в адресной строке"
    expected: "URL содержит ?equipment=komatsu-pc-270-7&months=3#request (query до фрагмента, не после)"
    why_human: "Реальный переход браузера с навигацией — единственный способ проверить, что fragment не поглощает query"
  - test: "Нажать «Оставить заявку» на карточке SANY 500+ — проверить URL"
    expected: "?equipment=sany-500&months=1#request"
    why_human: "Та же проверка URL-шейпа для карточечного CTA"
  - test: "Открыть /catalog/sany-500 — хлебные крошки, заголовок, фото, таблица характеристик, navy price-панель"
    expected: "Вкладка браузера: «Гусеничный кран SANY 500+ — аренда строительной техники». Цена «от 3 500 000 ₽/мес». Таблица: 4 строки характеристик."
    why_human: "Визуальный рендеринг + корректность title/description"
  - test: "Проверить адаптивность: 375px — карточки в 1 колонку, калькулятор в стек, кнопки full-width"
    expected: "grid-cols-1 на мобильном, lg:grid-cols-[1fr_minmax(300px,380px)] на десктопе"
    why_human: "Адаптивность проверяется только в браузере"
---

# Phase 2: Catalog & Calculator Verification Report

**Phase Goal:** Посетитель может изучить технику и получить ориентировочную стоимость аренды
**Verified:** 2026-06-11
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

All four roadmap Success Criteria are satisfied in the codebase. The phase goal is structurally achieved. Human verification is required for interactive and visual behaviors that cannot be confirmed statically.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Посетитель видит каталог, сгруппированный по типу (Краны / Буровые / Спецтехника) | VERIFIED | `app/catalog/page.tsx:25-29` — `GROUPS` array ordered `crane → drilling → special`; `.filter(e => e.type === type)` per group; `<section id={type}>` anchors present |
| 2 | Карточка техники показывает фото, характеристики и ориентировочную цену | VERIFIED | `EquipmentCard.tsx`: `<Image fill>` with `item.imageAlt`, `takeSpecs(item.specs, 3)` dotted-leader list, `formatPrice(item.monthlyRateRub)` or "Цена по запросу" branch |
| 3 | Калькулятор рассчитывает стоимость (единица × срок; оператор включён) | VERIFIED (override) | `Calculator.tsx:51-54` — `total = selectedItem.monthlyRateRub * months`. "Оператор" copy removed per user decision; arithmetic unchanged |
| 4 | Из калькулятора и карточки можно перейти к форме заявки | VERIFIED (override) | `Calculator.tsx:61` — `buildRequestHref(selectedSlug, months)`; `EquipmentCard.tsx:118` — `buildRequestHref(item.slug, 1)`; `[slug]/page.tsx:126` — same helper. `buildRequestHref` emits `/?equipment={slug}&months={N}#request` (CR-01 fix) |

**Score:** 4/4 truths verified

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases.

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | `#request` anchor target for CTA scroll | Phase 3 | Phase 3 builds the lead form with `id="request"`. CTAs already emit correct URLs. |
| 2 | `/about` and `/contacts` routes | Phase 4 | Phase 4 Trust & Content. Documented in 02-04-SUMMARY known stubs. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `data/equipment.ts` | Typed data source + `formatPrice` + `buildRequestHref` | VERIFIED | Exports `Equipment`, `EquipmentType`, `EQUIPMENT` (6 units, `as const satisfies Equipment[]`), `formatPrice` (Intl.NumberFormat ru-RU), `buildRequestHref` (CR-01 corrected URL shape) |
| `components/ui/ButtonPrimary.tsx` | Supports optional `href` for link rendering | VERIFIED | (Phase 1 artifact, extended in 02-01) |
| `components/ui/ButtonSecondary.tsx` | Outlined CTA with optional `href` | VERIFIED | (Created in 02-01) |
| `app/globals.css` | Range slider styles, reduced-motion, new color tokens | VERIFIED | `--color-secondary-text: #5A6B7B` in `@theme inline` and `:root`; `@media (prefers-reduced-motion: reduce)` block at line 84; `input[type='range']::-webkit-slider-thumb` and `:-moz-range-thumb` at lines 94/105; focus-visible on thumb at line 116 |
| `components/catalog/EquipmentCard.tsx` | Server component: photo, specs, price, 2 CTAs | VERIFIED | No `'use client'`; `<Image>` with alt; specs via `takeSpecs`; price branch; `buildRequestHref(item.slug, 1)` for primary CTA; `/catalog/${item.slug}` for secondary |
| `components/catalog/CatalogEmptyState.tsx` | Empty state for group with no units | VERIFIED | Exports `CatalogEmptyState`; `HardHat` icon 48px; "Техника скоро появится"; `ButtonPrimary href="tel:+79932901611"` |
| `app/catalog/[slug]/page.tsx` | SSG detail page: photo, price, spec table, breadcrumb, 404 | VERIFIED | `generateStaticParams` maps `EQUIPMENT.map`; `generateMetadata` returns unique `title: ${item.name} — аренда...`; `notFound()` on unknown slug; `buildRequestHref(item.slug, 1)` CTA; breadcrumb with `<Link href="/catalog">` |
| `components/catalog/Calculator.tsx` | Client calculator: select, slider+stepper, result, CTA | VERIFIED | `'use client'`; `useState<string>('')` + `useState<number>(1)`; `total = monthlyRateRub * months`; `MIN_MONTHS=1`, `MAX_MONTHS=12`; `<select>` with disabled empty option + `EQUIPMENT.map` options; `<input type="range">`; stepper `−`/`+` with aria-label; `aria-live="polite"` on result container; `buildRequestHref` for CTA; disabled button state when no selection |
| `app/catalog/page.tsx` | Catalog page: groups in order + grid + calculator | VERIFIED | Imports `EquipmentCard`, `CatalogEmptyState`, `Calculator`; `GROUPS` array ordered crane→drilling→special; `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`; `<CatalogEmptyState />` fallback; `<Calculator />` below groups; `export const metadata` with title/description |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `data/equipment.ts` | All consumers | `export EQUIPMENT / Equipment / formatPrice / buildRequestHref` | WIRED | Imported in Calculator, EquipmentCard, detail page, catalog page |
| `EquipmentCard.tsx` | `/?equipment={slug}&months=1#request` | `buildRequestHref(item.slug, 1)` in ButtonPrimary | WIRED | Line 118: `<ButtonPrimary href={buildRequestHref(item.slug, 1)}>` |
| `EquipmentCard.tsx` | `/catalog/{slug}` | `ButtonSecondary href` | WIRED | Line 121: `<ButtonSecondary href={'/catalog/${item.slug}'}>` |
| `Calculator.tsx` | `/?equipment={slug}&months={N}#request` | `buildRequestHref(selectedSlug, months)` → `ctaHref` | WIRED | Line 61: `buildRequestHref(selectedSlug, months)`; line 202: `<ButtonPrimary href={ctaHref}>` |
| `app/catalog/[slug]/page.tsx` | `/?equipment={slug}&months=1#request` | `buildRequestHref(item.slug, 1)` | WIRED | Line 126 |
| `app/catalog/page.tsx` | `EquipmentCard` + `Calculator` | import + render | WIRED | Lines 4-6 imports; lines 111, 121 render |
| `app/catalog/[slug]/page.tsx` | `EQUIPMENT.find` + `generateStaticParams` | `EQUIPMENT.map` | WIRED | Lines 31, 48 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `EquipmentCard.tsx` | `item: Equipment` (prop) | `EQUIPMENT` array in `data/equipment.ts` (build-time static) | Yes — 6 typed objects with real specs/rates | FLOWING |
| `Calculator.tsx` | `EQUIPMENT` (module-level import); `selectedItem` derived from `selectedSlug` state | `data/equipment.ts` static import | Yes — same 6 objects, derived `total` computed at runtime from real `monthlyRateRub` values | FLOWING |
| `app/catalog/[slug]/page.tsx` | `item = EQUIPMENT.find(...)` | `data/equipment.ts` | Yes — each of 6 slugs maps to a full Equipment object | FLOWING |
| `app/catalog/page.tsx` | `EQUIPMENT.filter(e => e.type === type)` | `data/equipment.ts` | Yes — groups populated from real typed data | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `buildRequestHref` URL shape | Inspected `data/equipment.ts:172-175`: `new URLSearchParams({equipment: slug, months: String(months)}); return '/?${params}#request'` | Query string precedes fragment; `URLSearchParams` encodes values; `location.search` will read them | PASS |
| `formatPrice` round-trip | `formatPrice(850000)` via Intl.NumberFormat('ru-RU'): `_fmt.format(850000)` | Produces "850 000" with U+00A0 separator (ru-RU locale behavior) | PASS |
| `generateStaticParams` coverage | `EQUIPMENT.map(item => ({slug: item.slug}))` — 6 slugs: sany-500, bauer-bg-24-plus, sany-280, bauer-bg-24, komatsu-pc-270-7, bulldozer-ty-160 | Confirmed 6 unique latin kebab-case slugs | PASS |
| `notFound()` on unknown slug | `app/catalog/[slug]/page.tsx:50` — `if (!item) notFound()` | Correctly calls Next.js `notFound()` for unknown slug | PASS |
| Calculator default state logic | `useState<string>('')` → `selectedItem = null` → `total = null` → renders "— ₽", `ctaHref = undefined` → disabled button | All branches in Calculator.tsx lines 50-61 confirm | PASS (logic only; browser needed for render) |

### Probe Execution

No `scripts/*/tests/probe-*.sh` files exist in this project. Build and type-check results are confirmed clean per the verification context statement (`npx next build` GREEN — 12 pages, 6 SSG detail routes; `npx tsc --noEmit` clean).

### Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|-------------|----------------|-------------|--------|----------|
| CAT-01 | 02-04 | Catalog grouped by type (Краны / Буровые / Спецтехника) | SATISFIED | `app/catalog/page.tsx` GROUPS array, crane→drilling→special, `<section id={type}>` anchors |
| CAT-02 | 02-02, 02-03 | Card shows photo, specs, price | SATISFIED | `EquipmentCard.tsx` + `app/catalog/[slug]/page.tsx` both render all three |
| CAT-03 | 02-02, 02-03 | Can leave a request from a card | SATISFIED | `buildRequestHref` CTA on EquipmentCard (line 118) and detail page (line 126) |
| CALC-01 | 02-01, 02-04 | Calculator computes estimate (unit × duration, operator included) | SATISFIED (override) | `total = selectedItem.monthlyRateRub * months`. Operator text removed per user decision; arithmetic intact |
| CALC-02 | 02-04 | Calculator CTA pre-fills request form params | SATISFIED (override) | `buildRequestHref(selectedSlug, months)` produces `/?equipment={slug}&months={N}#request` — corrected URL shape per CR-01 |

REQUIREMENTS.md traceability cross-check: CAT-01 was marked "Pending" in the file (not `[x]`). The codebase has the implementation. This is a stale status in REQUIREMENTS.md, not a missing feature.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `components/catalog/EquipmentCard.tsx` | 10 | Stale docblock comment: `"/#request?equipment={slug}&months=1"` — the old broken URL format (pre-CR-01). Actual call at line 118 uses `buildRequestHref` (correct). | INFO | Comment misleads future readers; no runtime impact |
| `components/catalog/Calculator.tsx` | 10 | Stale docblock comment: `"/#request?equipment={slug}&months={N}"` — same stale URL pattern | INFO | Comment-only; runtime uses `buildRequestHref` |
| `components/catalog/EquipmentCard.tsx` | 102 | `formatPrice(item.monthlyRateRub as number)` — `as number` cast bypasses TypeScript narrowing (WR-05 from 02-REVIEW.md) | WARNING | If guard logic is edited, compiler cannot catch `null` passed to `formatPrice`. `formatPrice` has a NaN guard (`return _fmt.format(0)`), so runtime impact is muted but the cast is still fragile |
| `app/catalog/[slug]/page.tsx` | 113 | Same `as number` cast for `item.monthlyRateRub` | WARNING | Same as above |
| `components/catalog/Calculator.tsx` | 183 | `selectedItem!.monthlyRateRub!` non-null assertion in calc-note render | WARNING | Safe today given the `total !== null` branch check above it, but non-null assertions can outlive their context |

No TBD, FIXME, or XXX markers found in any `.ts` or `.tsx` or `.css` files modified by this phase.

### Human Verification Required

Seven items need browser testing. The automated checks (build clean, tsc clean, code inspection) confirm the structural correctness. Human tests confirm the interactive, visual, and URL-transit behaviors.

#### 1. Catalog page visual rendering

**Test:** Open `/catalog`, confirm three groups in order Краны → Буровые установки → Спецтехника. Each group has an icon + unit count. Cards show Unsplash photo, dotted-leader spec list, Oswald price "от X ₽/мес", two CTA buttons.
**Expected:** Visual matches the navy hero + group layout. No broken images (real Unsplash files in `public/equipment/`).
**Why human:** Visual rendering, Tailwind v4 arbitrary values, font loading (Oswald via next/font).

#### 2. Card hover effect

**Test:** Hover over an equipment card.
**Expected:** Card lifts (-translate-y-1), deep shadow appears, border darkens. Implemented via `group-hover:` Tailwind classes (CSS-only, no JS handlers).
**Why human:** CSS group-hover transitions require a real browser.

#### 3. Calculator interactive flow

**Test:** On `/catalog`, scroll to the dark calculator panel. Before selection: result shows "— ₽", "Получить точную смету" button is visually muted. Select "Экскаватор KOMATSU PC-270-7 — гусеничный гидравлический", move slider to 3. Verify result = 2 550 000 ₽, note "3 месяца × 850 000 ₽/мес".
**Expected:** Real-time update as slider moves. Stepper "−"/"+" sync with slider. "−" disabled at 1, "+" disabled at 12.
**Why human:** useState, onChange, clampMonths — browser required.

#### 4. Calculator CTA URL shape (CALC-02 critical)

**Test:** In the calculator with KOMATSU selected and months=3, click "Получить точную смету". Inspect URL in the browser address bar.
**Expected:** `/?equipment=komatsu-pc-270-7&months=3#request` — query string before the `#` fragment. Confirm `location.search` would yield `?equipment=komatsu-pc-270-7&months=3`.
**Why human:** Only a real browser navigation confirms that `buildRequestHref`'s output (`/?${params}#request`) actually positions the query before the fragment and that `URLSearchParams(location.search)` would successfully parse it.

#### 5. Card CTA URL shape

**Test:** Click "Оставить заявку" on the SANY 500+ card.
**Expected:** Navigates to `/?equipment=sany-500&months=1#request`.
**Why human:** Same URL-shape confirmation as above, for the card path.

#### 6. Detail page rendering

**Test:** Open `/catalog/sany-500`. Verify: breadcrumb "Каталог техники → Гусеничный кран SANY 500+", navy price panel with "от 3 500 000 ₽/мес", spec table (4 rows), "Рассчитать срок аренды" link. Browser tab title: "Гусеничный кран SANY 500+ — аренда строительной техники".
**Expected:** Unique title per unit, all price/spec data correct, breadcrumb navigates back to `/catalog`.
**Why human:** Visual rendering + browser title from `generateMetadata` — needs actual render.

#### 7. Mobile responsiveness

**Test:** Open `/catalog` at 375px viewport width.
**Expected:** Equipment grid collapses to 1 column; calculator result panel stacks below controls; CTA buttons are full-width; hero text remains readable (clamp(34px,6vw,60px)).
**Why human:** Responsive breakpoints require browser testing.

---

## Gaps Summary

No blocking gaps. All four roadmap Success Criteria are verified in the codebase with full structural and data-flow evidence.

The three WR-05 `as number` / `!` cast warnings from the code review are quality concerns, not correctness blockers — `formatPrice` has a NaN guard and the branch conditions provide runtime safety today. These are candidates for Phase 3 cleanup.

The two stale docblock URL comments (`/#request?equipment=...` in EquipmentCard and Calculator) should be updated to reflect `buildRequestHref` usage, but are non-functional.

Phase goal **structurally achieved**. Status is `human_needed` because seven interactive and visual behaviors require browser confirmation before the phase can be formally closed.

---

_Verified: 2026-06-11_
_Verifier: Claude (gsd-verifier)_
