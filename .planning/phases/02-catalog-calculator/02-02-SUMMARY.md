---
phase: 02-catalog-calculator
plan: 02
subsystem: catalog-components
tags: [catalog, equipment-card, empty-state, server-component, tailwind-v4]
dependency_graph:
  requires: ["02-01"]
  provides: ["EquipmentCard", "CatalogEmptyState"]
  affects: ["02-04-catalog-page"]
tech_stack:
  added: []
  patterns:
    - "Tailwind group/group-hover для CSS-hover в серверном компоненте"
    - "next/image fill + aspect-video wrapper для 16:9 с object-cover"
    - "Object.entries(specs).slice(0,3) для 2–3 характеристик из Record"
key_files:
  created:
    - components/catalog/EquipmentCard.tsx
    - components/catalog/CatalogEmptyState.tsx
  modified: []
decisions:
  - "Hover через Tailwind group/group-hover (CSS-only), а не onMouseEnter — серверный компонент не поддерживает JS-обработчики"
  - "next/image с fill + relative-wrapper aspect-video вместо fixed width/height — адаптивно масштабируется в grid"
  - "takeSpecs(specs, 3) = Object.entries(specs).slice(0,3) — показываем первые 3 пары, остальные — на detail-странице"
metrics:
  duration: "8m"
  completed: "2026-06-10"
  tasks_completed: 2
  files_created: 2
---

# Phase 02 Plan 02: EquipmentCard & CatalogEmptyState Summary

**One-liner:** Серверные компоненты карточки техники (фото 16:9, характеристики, цена, два CTA) и empty-state группы каталога с CTA «Позвонить нам».

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | EquipmentCard — серверная карточка | 6f04285 | components/catalog/EquipmentCard.tsx |
| 2 | CatalogEmptyState — empty-state группы | 183de10 | components/catalog/CatalogEmptyState.tsx |

## What Was Built

### EquipmentCard (`components/catalog/EquipmentCard.tsx`)

Server component (no `'use client'`). Принимает `{ item: Equipment }`.

- Фото: `next/image` с `fill` в обёртке `aspect-video`, `object-cover`, фон-плейсхолдер `#F4F6F9`
- Заголовок h3: 16px/700, `line-clamp-2`, `#1C2B3A`
- Характеристики: первые 3 пары из `item.specs` (label `#5A6B7B`, value `#1C2B3A`)
- Цена: `«от {formatPrice(rate)} ₽/мес»` при `monthlyRateRub !== null`, иначе `«Цена по запросу»`
- Дисклеймер: `«Ориентировочная цена · оператор включён · мин. 1 мес»`
- CTA `ButtonPrimary href="/#request?equipment={slug}&months=1"` → форма заявки
- CTA `ButtonSecondary href="/catalog/{slug}"` → detail-страница
- Hover: Tailwind `group` + `hover:shadow-[0_4px_16px_rgba(15,42,71,0.10)]` + `hover:border-[#B0BEC5]` (CSS-only)
- `focus-within` применяет тот же эффект при табуляции на дочерние ссылки (accessibility)

### CatalogEmptyState (`components/catalog/CatalogEmptyState.tsx`)

Server component. Показывается когда группа техники пуста.

- Иконка `HardHat` из `lucide-react`, 48×48, `#5A6B7B`
- Заголовок «Техника скоро появится» 24px/700, `#1C2B3A`
- Текст «Раздел обновляется. Позвоните нам — поможем подобрать нужное оборудование.» 16px/400, `#5A6B7B`
- CTA `ButtonPrimary href="tel:+79932901611"` → звонок

## Decisions Made

1. **CSS-only hover через Tailwind group** — серверный компонент не поддерживает JS-обработчики (`onMouseEnter`). Tailwind `group`/`group-hover:` компилируется в чистый CSS, работает в серверном рендеринге.

2. **next/image fill + aspect-video wrapper** — использование `fill` с relative-обёрткой `aspect-video` вместо фиксированных `width`/`height` даёт адаптивное 16:9 изображение без зашитых пикселей, что корректно работает в responsive grid (1/2/3 колонки).

3. **takeSpecs(specs, 3)** — `Object.entries(specs).slice(0, 3)` — первые 3 характеристики на карточке, полная таблица на detail-странице.

## Deviations from Plan

**None** — план выполнен точно как написан.

## Threat Model Verification

| Threat ID | Mitigation | Status |
|-----------|------------|--------|
| T-02-03 | slug берётся из `item: Equipment` (типизированный датасет), не из пользовательского ввода; months жёстко = 1 | Applied — `href={\`/#request?equipment=${item.slug}&months=1\`}` |
| T-02-04 | Все данные публичны | Accepted |

## Known Stubs

None — оба компонента полностью реализованы и не содержат заглушек.

## Threat Flags

None — компоненты статичны, нет сетевых запросов, нет пользовательского ввода.

## Self-Check: PASSED

- [x] `components/catalog/EquipmentCard.tsx` — существует
- [x] `components/catalog/CatalogEmptyState.tsx` — существует
- [x] Commit 6f04285 — существует
- [x] Commit 183de10 — существует
- [x] `npx tsc --noEmit` — без ошибок
