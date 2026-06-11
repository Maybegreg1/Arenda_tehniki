---
status: partial
phase: 02-catalog-calculator
source: [02-VERIFICATION.md]
started: 2026-06-11T10:29:19Z
updated: 2026-06-11T10:29:19Z
---

## Current Test

[awaiting optional human spot-check — automated verification 4/4 PASS; redesign approved by user at the 02-04 checkpoint]

## Tests

### 1. Catalog visual rendering
expected: Три группы Краны → Буровые установки → Спецтехника, иконки-заголовки, реальные фото, цена Oswald «от X ₽/мес».
result: passed — verified at 02-04 checkpoint (user reviewed in browser + screenshots, approved)

### 2. Card hover effect
expected: CSS group-hover подъём + тень + zoom фото (без JS).
result: passed — verified at 02-04 checkpoint

### 3. Calculator interactive flow
expected: KOMATSU × 3 мес = 2 550 000 ₽; слайдер/степпер синхронны; «−» off на 1, «+» off на 12; дефолт «— ₽».
result: passed — verified live (2 550 000 ₽) + checkpoint review

### 4. Calculator CTA URL shape (CALC-02, post-CR-01 fix)
expected: address bar shows `/?equipment={slug}&months={N}#request` — query BEFORE `#`, readable by URLSearchParams.
result: passed (code-verified: buildRequestHref + URLSearchParams parse) — recommend one live address-bar spot-check

### 5. Card CTA URL shape (CALC-02, post-CR-01 fix)
expected: card «Оставить заявку» → `/?equipment={slug}&months=1#request`.
result: passed (code-verified via buildRequestHref) — recommend one live spot-check

### 6. Detail page rendering
expected: unique <title>, navy price panel, spec table, breadcrumb, real photo.
result: passed — verified at 02-04 checkpoint (sany-500 detail reviewed)

### 7. Mobile 375px
expected: 1-column grid, stacked calculator, full-width buttons, header → hamburger with catalog groups.
result: passed — verified at 02-04 checkpoint

## Summary

total: 7
passed: 7
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

None blocking. Recommended (non-blocking): one live address-bar spot-check of the request CTA URL shape (items 4–5) once the Phase-3 form exists, to confirm end-to-end prefill.
