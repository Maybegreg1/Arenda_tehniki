---
phase: 02-catalog-calculator
reviewed: 2026-06-11T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - app/layout.tsx
  - app/page.tsx
  - app/globals.css
  - app/catalog/page.tsx
  - app/catalog/[slug]/page.tsx
  - components/layout/Header.tsx
  - components/catalog/EquipmentCard.tsx
  - components/catalog/CatalogEmptyState.tsx
  - components/catalog/Calculator.tsx
  - components/ui/ButtonPrimary.tsx
  - components/ui/ButtonSecondary.tsx
  - data/equipment.ts
findings:
  critical: 1
  warning: 6
  info: 5
  total: 12
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-06-11
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Reviewed the Phase-2 catalog + calculator surface (catalog list, detail page, dark
calculator panel, header, card, buttons, equipment dataset, global CSS). The code is
clean, well-commented, and the stated security mitigation (slug sourced only from the
typed `EQUIPMENT` dataset, never from raw URL params) holds — there is **no reflected
injection vector** and the calculator clamp is mathematically sound.

However, the central conversion contract of this phase is broken. **Every "Оставить
заявку" / "Получить точную смету" CTA emits a structurally malformed URL** in which the
query string is buried inside the fragment, so the Phase-3 form (whose contract is "read
`URLSearchParams`, pre-fill equipment + months", UI-SPEC line 634) will receive an empty
query and pre-fill nothing. This is the whole point of the phase (lead capture with
context) and it is dead on arrival as written. The defect is in the UI-SPEC contract
(line 621) and faithfully replicated across four files, so it must be fixed at the
contract level, not patched in one place.

Secondary issues: a missing `#request` anchor target and two missing routes (`/about`,
`/contacts`) that every nav/CTA links to (broken links / failed scroll), plus several
accessibility and consistency warnings around the disabled calculator CTA, the slider
label duplication, and inline-event focus/hover handling.

## Critical Issues

### CR-01: All lead-capture CTAs emit a malformed URL — query string is swallowed by the fragment

**File:** `components/catalog/Calculator.tsx:61`, `components/catalog/EquipmentCard.tsx:118`, `app/catalog/[slug]/page.tsx:126`, `components/layout/Header.tsx:99,135`, `app/page.tsx:23` (root cause: UI-SPEC §Request CTA Transition Contract line 621)

**Issue:**
The CTA href is built as `/#request?equipment=${slug}&months=${months}`. In URL syntax the
fragment (`#…`) is the **last** component; a `?` that appears *after* `#` is part of the
fragment, not a query string. So for `/#request?equipment=sany-500&months=3`:

- `location.search` → `""` (empty)
- `location.hash` → `"#request?equipment=sany-500&months=3"`
- `new URLSearchParams(location.search).get('equipment')` → `null`

(Verified with Node's `URL` parser.) The Phase-3 contract this CTA exists to satisfy is
explicit — UI-SPEC line 634: *"The form at /#request reads URLSearchParams, pre-fills
equipment name and months."* That read returns nothing. The equipment + months context
never reaches the form, defeating CALC-02 / D-02 and the primary business goal of the
phase (capturing a lead *with* the selected unit). It also means the `months` clamp work
in the calculator produces a value that is then discarded.

This is the contract (UI-SPEC line 621), so fix it there first, then update all call
sites. Two correct shapes (pick one and make Phase 3 read the matching source):

```ts
// Option A — query first, then fragment (canonical; URLSearchParams(location.search) works):
//   /?equipment=sany-500&months=3#request
const ctaHref =
  selectedSlug !== ''
    ? `/?equipment=${encodeURIComponent(selectedSlug)}&months=${months}#request`
    : undefined;

// Option B — keep the hash router style but parse from location.hash in Phase 3:
//   /#request?equipment=sany-500&months=3   (then: new URLSearchParams(location.hash.split('?')[1] ?? ''))
```

Option A is preferred: it keeps `#request` as a real scroll anchor *and* makes the query
parseable via the standard `location.search` path the spec already assumes. Whichever is
chosen, the slug should be `encodeURIComponent`-wrapped at the boundary (defensive; slugs
are kebab-case today but the type is `string`).

**Test that should catch this:** a unit/integration test asserting
`new URLSearchParams(new URL(ctaHref, 'http://x').search).get('equipment') === slug` for a
card/calculator CTA. Today that assertion fails (returns `null`).

## Warnings

### WR-01: Nav and CTAs link to routes/anchors that do not exist (broken links + failed scroll)

**File:** `components/layout/Header.tsx:27-28,99,135`, `components/layout/Footer.tsx:23-24`, `app/catalog/[slug]/page.tsx:130`, all `/#request` CTAs

**Issue:** Confirmed by `Glob` that the only routes are `/`, `/catalog`, `/catalog/[slug]`.
Yet:
- Header + Footer nav link to `/about` and `/contacts` → both 404 on click.
- Every CTA targets `/#request`, but a `Grep` for `id="request"` across the repo returns
  **no match** — the anchor target does not exist, so the scroll-to-form does nothing
  (lands at top of `/`).
- Detail page "Рассчитать срок аренды" links to `/catalog#calculator`; `#calculator`
  exists (Calculator.tsx:65), so that one is fine.

For a marketing site whose entire purpose is lead capture, shipping nav that 404s and a
primary CTA that scrolls nowhere is a user-visible regression. If `/about`, `/contacts`,
and the `#request` form genuinely arrive in a later phase, that is a planning decision —
but it should be tracked explicitly, because right now the links are live and broken.

**Fix:** Either (a) gate the not-yet-built nav items / CTAs behind the phase that builds
them, or (b) add placeholder routes / a placeholder `#request` section so the links
resolve. At minimum, document the dangling targets in the phase summary so they are not
mistaken for "done".

### WR-02: Disabled calculator CTA is invisible to assistive tech and likely fails contrast

**File:** `components/catalog/Calculator.tsx:205-221`

**Issue:** When no equipment is selected, the CTA renders as a `<button aria-disabled="true"
tabIndex={-1}>` with `pointerEvents: 'none'` and text color `rgba(255,255,255,0.45)` on
background `#1B3A5C`. Two problems:
1. `tabIndex={-1}` + `pointer-events: none` removes it from the tab order *and* from
   pointer interaction, so a keyboard or screen-reader user cannot focus it to discover
   *why* it is disabled — the `aria-disabled` hint is unreachable. The adjacent `aria-live`
   region helps, but the button itself is a dead element.
2. White at 45% opacity over `#1B3A5C` is roughly a 2:1 contrast ratio, below WCAG 1.4.3
   (4.5:1) and even below 3:1 for large text. The label is unreadable for low-vision users.

**Fix:** Keep it focusable for discoverability (`disabled` on a real button conveys state
natively, or keep `aria-disabled` but allow focus by dropping `tabIndex={-1}` and
`pointer-events:none`). Raise the disabled text to at least `rgba(255,255,255,0.6)` and
verify ≥4.5:1 (or use a lighter muted token). Disabled controls are exempt from contrast
under WCAG only when truly `disabled`; an `aria-disabled` button is still in scope.

### WR-03: Slider has both `aria-label` and a visible `<label htmlFor>`, and redundant ARIA on a native range

**File:** `components/catalog/Calculator.tsx:99-121`

**Issue:** The range input is associated with a visible `<label htmlFor="calc-months-slider">`
("Срок аренды") *and* carries `aria-label="Срок аренды в месяцах"`. `aria-label` overrides
the visible label, so screen-reader users hear "Срок аренды в месяцах" while sighted users
see "Срок аренды" — the accessible name no longer matches the visible label (WCAG 2.5.3
Label in Name risk), and the visible `<label>` is effectively orphaned. Additionally,
`aria-valuemin` / `aria-valuemax` / `aria-valuenow` are redundant (and can desync) on a
native `<input type="range">`, which already exposes these from `min`/`max`/`value`.

**Fix:** Drop `aria-label` from the slider so the visible `<label>` provides the name (keep
`aria-valuetext` for the "N месяцев" word form, which native range does not provide).
Remove `aria-valuemin/max/now` — they duplicate native semantics.

### WR-04: Hover/focus colors driven by inline event handlers don't reset on disabled-state or blur edge cases

**File:** `components/catalog/Calculator.tsx:144-152, 319-333`, `components/ui/ButtonPrimary.tsx:46-51`, `components/ui/ButtonSecondary.tsx:46-51`

**Issue:** Hover and focus visuals are applied by mutating `e.currentTarget.style` in
`onMouseEnter`/`onFocus` and reverting in `onMouseLeave`/`onBlur`. This pattern has known
gaps:
- The number input's `onBlur` resets `outline` to `'none'` but the `StepperButton` `onBlur`
  also unconditionally clears `outline` even when `disabled` — harmless today, but the
  hover handlers guard on `!disabled` while blur does not, an inconsistency that will bite
  if the disabled transition happens while focused.
- If the pointer leaves the window without firing `onMouseLeave` (e.g., the element
  unmounts mid-hover, or a touch device fires enter without leave), the hover color sticks.
- These handlers re-run on every render and bypass `prefers-reduced-motion` (the CSS
  `@media (prefers-reduced-motion)` block at globals.css:84 disables `transition`, but
  inline style mutations are instantaneous JS, not transitions, so the reduced-motion
  contract is silently only half-honored — acceptable for color, noted for completeness).

This is a deliberate Tailwind-v4 workaround per the project caveat, so it is a WARNING not
a blocker, but it is fragile. **Fix:** prefer CSS `:hover`/`:focus-visible` via a small
scoped class or `data-` attribute where possible (the card already does this correctly with
`group-hover`/`focus-within`), reserving inline handlers only for the genuinely
unexpressible cases.

### WR-05: `monthlyRateRub as number` / `as` casts defeat the null-safety the code just checked

**File:** `app/catalog/[slug]/page.tsx:113`, `components/catalog/EquipmentCard.tsx:102`, `components/catalog/Calculator.tsx:183`

**Issue:** Several sites compute `hasPrice = item.monthlyRateRub !== null` (or check
`total !== null`) and then pass `item.monthlyRateRub as number` / `selectedItem!.monthlyRateRub!`
to `formatPrice`. The `as number` and `!` assertions discard the compiler's ability to
verify the narrowing. Today the runtime guard makes them safe, but if the guard condition
is ever edited (e.g., someone changes `hasPrice` logic) the cast will silently pass
`null`/`NaN` into `Intl.NumberFormat`, which renders the string "NaN" to the user with no
error. This contradicts the project's "never trust… fail fast" and type-safety conventions.

**Fix:** Narrow with a local variable instead of asserting, so the type system enforces it:
```ts
const rate = item.monthlyRateRub;
// ...
{rate !== null && (
  <span className="tnum">{formatPrice(rate)}</span>
)}
```
In the calculator, derive `total` and render off the narrowed `total !== null` branch
without re-reaching into `selectedItem!.monthlyRateRub!`.

### WR-06: `formatPrice` has no guard against negative / non-finite input

**File:** `data/equipment.ts:158-160`

**Issue:** `formatPrice(rub: number)` blindly formats whatever it receives. With the malformed
casts in WR-05, or any future caller, a `NaN` renders as "NaN" and a negative renders as
"-650 000" with no validation. The calculator multiplies `monthlyRateRub * months`; months
is clamped to [1,12] so overflow is not a concern today, but the formatter is a shared
boundary utility consumed by three components and should be defensive.

**Fix:** Clamp/validate at the boundary:
```ts
export function formatPrice(rub: number): string {
  if (!Number.isFinite(rub) || rub < 0) return '—';
  return _fmt.format(rub);
}
```

## Info

### IN-01: `clampMonths` `isFinite` guard is effectively dead for the empty-input path

**File:** `components/catalog/Calculator.tsx:40-44`

**Issue:** Clearing the number input yields `''`; `Number('')` is `0` (not `NaN`), so the
`if (!isFinite(n)) return MIN_MONTHS` branch is never taken for the empty case — the
subsequent `Math.max(MIN_MONTHS, …)` already coerces `0 → 1`. The guard only triggers for
genuinely non-numeric strings (e.g. `'abc' → NaN`), which a `type="number"` input largely
prevents. The clamp result is **correct** in all cases (this is why it is Info, not a bug),
but the guard reads as if it handles the empty case when the `Math.max` floor is what
actually does. Consider a comment or simplification so the intent is not misread later.

### IN-02: Mixed Russian/English in code comments and identifiers across the module

**File:** throughout (e.g. `components/catalog/Calculator.tsx` Russian docblock vs `app/catalog/[slug]/page.tsx` English docblock)

**Issue:** Some files document in Russian (`Calculator.tsx`, `EquipmentCard.tsx`,
`CatalogEmptyState.tsx`, `equipment.ts`), others in English (`layout.tsx`, detail
`page.tsx`, button components). Not a defect, but inconsistent for maintainers. Pick one
language for code comments (user-facing copy stays Russian regardless).

### IN-03: Fractional pixel font sizes (`12.5px`, `13.5px`) round inconsistently across browsers

**File:** `app/catalog/[slug]/page.tsx:121`, `components/catalog/EquipmentCard.tsx:88,111`

**Issue:** `text-[12.5px]` / `text-[13.5px]` are valid but sub-pixel font sizes are rounded
differently by rendering engines and may look 12px on one browser and 13px on another.
Prefer integer sizes or a defined type scale for predictable rendering.

### IN-04: Duplicated `TYPE_LABEL` map and slug→href construction across components

**File:** `components/catalog/EquipmentCard.tsx:24-28`, `app/catalog/[slug]/page.tsx:24-28`, plus the repeated `/#request?equipment=${slug}&months=…` literal in 4 files

**Issue:** The `Record<EquipmentType, string>` label map is defined identically in two
components, and the CTA href template is hand-written in four places. DRY: once CR-01 is
fixed, the corrected href is far less error-prone if centralized. Extract a
`buildRequestHref(slug, months)` helper in `data/equipment.ts` (next to `formatPrice`) and a
shared `TYPE_LABEL` export, so the fix lands in one spot and cannot drift.

### IN-05: Footer brand/phone/email are literal placeholders (`[Название]`, `[телефон]`, `[email]`)

**File:** `components/layout/Footer.tsx:36,62-63,84`

**Issue:** The footer ships visible placeholder tokens (`[Название]`, `Телефон: [телефон]`,
`Email: [email]`, `© 2026 [Название]`). The docblock acknowledges these are Phase-1
placeholders deferred to Phase 4 (threat register T-03-02: accept), so this is tracked —
flagged only so it is not forgotten before any public launch, since literal brackets on a
production lead-gen page undermine trust. (Footer is outside the explicit review scope but
is rendered on every page under review.)

---

_Reviewed: 2026-06-11_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
