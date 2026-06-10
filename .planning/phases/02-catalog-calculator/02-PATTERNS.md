# Phase 2: Catalog & Calculator — Pattern Map

**Mapped:** 2026-06-10
**Files analyzed:** 7 (новые/изменяемые файлы фазы 2)
**Analogs found:** 7 / 7

---

## File Classification

| Новый / изменяемый файл | Role | Data Flow | Ближайший аналог | Качество совпадения |
|-------------------------|------|-----------|------------------|---------------------|
| `data/equipment.ts` | model / data-module | static-data | `components/layout/Header.tsx` (const-массив) | partial — same const-array pattern |
| `app/catalog/page.tsx` | page (server component) | request-response | `app/page.tsx` | exact — same page role and metadata |
| `app/catalog/[slug]/page.tsx` | page (server component) | request-response | `app/page.tsx` | exact — same page role, adds dynamic segment |
| `components/catalog/EquipmentCard.tsx` | component (server) | static-data | `components/layout/Footer.tsx` | role-match — server component, container pattern |
| `components/catalog/Calculator.tsx` | component (client) | event-driven | `components/ui/ButtonPrimary.tsx` + `components/layout/Header.tsx` | role-match — client component, inline-hover pattern |
| `components/ui/ButtonSecondary.tsx` | ui-component (client) | request-response | `components/ui/ButtonPrimary.tsx` | exact — same button pattern, different visual variant |
| `app/globals.css` | config | — | `app/globals.css` (изменяемый) | self — добавить reduced-motion и slider CSS |

---

## Pattern Assignments

### `data/equipment.ts` (model, static-data)

**Аналог:** `components/layout/Header.tsx` (строки 22–27) — паттерн типизированного const-массива.

**Imports pattern** — нет импортов: файл экспортирует только типы и данные.

**Core pattern** (по аналогии с lines 22–27 из Header.tsx):
```typescript
// Header.tsx lines 22–27 — образец типизированного const-массива
const NAV_LINKS = [
  { href: '/', label: 'Главная' },
  { href: '/catalog', label: 'Каталог техники' },
  { href: '/about', label: 'О компании' },
  { href: '/contacts', label: 'Контакты' },
] as const;
```

**Применение к data/equipment.ts:** тот же `as const` подход, но с полноценным TS-типом и экспортом:
```typescript
// Копировать структуру: тип сначала, затем массив с as const
export type EquipmentType = 'crane' | 'drilling' | 'special';

export type Equipment = {
  slug: string;
  name: string;
  type: EquipmentType;
  keySpec: string;         // для опции селектора: "{name} — {keySpec}"
  specs: Record<string, string>;
  monthlyRateRub: number | null;   // null → "Цена по запросу"
  imageSrc: string;
  imageAlt: string;
  description?: string;
  // Зарезервировано для будущего (D-11 — не выводить в v1):
  videoUrl?: string;
  pdfUrl?: string;
};

export const EQUIPMENT: Equipment[] = [
  // ... данные из CONTEXT.md §Specific Ideas
] as const satisfies Equipment[];
```

**Slug-конвенция:** строчный латинский kebab-case, строгое соответствие CONTEXT D-02 (используется в URL и query-параметрах `?equipment={slug}`).

---

### `app/catalog/page.tsx` (page, server component)

**Аналог:** `app/page.tsx` (все строки)

**Imports pattern** (lines 1 из page.tsx + аналог layout.tsx lines 1–5):
```typescript
// app/page.tsx lines 1 — импорт клиентских компонентов из серверного page
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

// app/layout.tsx lines 1–5 — паттерн metadata в серверном файле
import type { Metadata } from 'next';
```

**Metadata pattern** (layout.tsx lines 15–18):
```typescript
// layout.tsx lines 15–18 — скопировать структуру export const metadata
export const metadata: Metadata = {
  title: 'Аренда строительной техники — краны, буровые установки',
  description: 'Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии.',
};
```

**Container pattern** (page.tsx line 10 + Header.tsx line 71):
```typescript
// page.tsx line 10 — обёртка контента страницы
<main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-12 md:py-16">

// Header.tsx line 71 — тот же контейнер в компоненте
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 h-full flex items-center justify-between">
```

**Typography pattern** (page.tsx lines 11–17):
```typescript
// page.tsx lines 11–17 — h1 + body-text с hardcoded hex (Tailwind v4 caveat)
<h1 className="text-[40px] md:text-[56px] font-bold leading-[1.15] text-[#0F2A47]">
  Аренда тяжёлой строительной техники
</h1>
<p className="mt-4 text-[16px] leading-[1.6] text-[#1C2B3A] max-w-[640px]">
  ...
</p>
```

**Адаптация для catalog/page.tsx:** h1 32px (не hero 40/56px), subtitle 16px/400 `#8899AA`, фон страницы `bg-[#F4F6F9]` (уже задан в layout body). Группы — итерация по `EquipmentType`, каждая группа: `<h2>` + CSS-grid карточек. Calculator в конце страницы.

---

### `app/catalog/[slug]/page.tsx` (page, server component, dynamic route)

**Аналог:** `app/page.tsx` (все строки) + паттерн metadata из `app/layout.tsx`

**generateStaticParams pattern** — нового аналога в кодовой базе нет; следовать Next.js App Router конвенции:
```typescript
// Нет аналога в кодовой базе — использовать стандарт Next.js App Router
export function generateStaticParams() {
  return EQUIPMENT.map((item) => ({ slug: item.slug }));
}
```

**Dynamic metadata pattern** — нового аналога нет; конвенция:
```typescript
// Нет аналога в кодовой базе — следовать Next.js generateMetadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = EQUIPMENT.find((e) => e.slug === params.slug);
  if (!item) return {};
  return {
    title: `${item.name} — аренда строительной техники`,
    description: item.description ?? `Аренда ${item.name} с оператором по Западной Сибири.`,
  };
}
```

**Container и typography** — идентичны `app/catalog/page.tsx` (см. выше).

**Breadcrumb pattern** — нового аналога нет; реализация через Next.js `Link`:
```typescript
// Footer.tsx lines 46–50 — паттерн Link в серверном компоненте (ближайший аналог)
<Link
  href={href}
  className="text-[14px] text-white/80 transition-colors duration-100 hover:text-white"
>
  {label}
</Link>
```

---

### `components/catalog/EquipmentCard.tsx` (component, server)

**Аналог:** `components/layout/Footer.tsx` (все строки) — серверный компонент, контейнер-паттерн, hardcoded hex, `Link` из next/link.

**Imports pattern** (Footer.tsx lines 16–17):
```typescript
// Footer.tsx lines 16–17 — импорты серверного компонента
import Link from 'next/link';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
```

**Hardcoded hex pattern** (Footer.tsx lines 29, 37, 39, 61):
```typescript
// Footer.tsx lines 29, 37, 61 — цвета через hardcoded hex, никаких var(--color-*)
<footer style={{ background: '#0F2A47' }}>
<p className="text-[20px] font-bold text-white mb-2">[Название]</p>
<p className="text-[14px] leading-[1.4]" style={{ color: '#8899AA' }}>
```

**Container/grid pattern** (Footer.tsx lines 32–33):
```typescript
// Footer.tsx lines 32–33 — контейнер + CSS grid
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-12">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
```

**Hover на карточке — CSS-only (server component):** т.к. EquipmentCard — серверный компонент, hover через Tailwind group-класс (`group`, `group-hover:`) — аналогично комментарию из UI-SPEC, НЕ через onMouseEnter (это только для client компонентов). Пример из UI-SPEC:
```typescript
// UI-SPEC §Equipment Card — hover через Tailwind group (server-safe)
<article className="group rounded-[6px] border border-[#E2E8F0]
  hover:shadow-[0_4px_16px_rgba(15,42,71,0.10)]
  hover:border-[#B0BEC5]
  transition-[box-shadow,border-color] duration-150">
```

**Применение ButtonPrimary как ссылки** — нового аналога в кодовой базе нет; ButtonPrimary сейчас рендерит `<button>`. Нужно добавить prop `href` или обернуть в `<a>`. Оба варианта описаны в UI-SPEC §ButtonPrimary Usage Note.

---

### `components/catalog/Calculator.tsx` (component, client, event-driven)

**Аналог:** `components/ui/ButtonPrimary.tsx` (все строки) + `components/layout/Header.tsx` (все строки) — оба client компонента, паттерн inline-hover через onMouseEnter/onMouseLeave.

**'use client' + imports pattern** (ButtonPrimary.tsx lines 1–3, Header.tsx lines 1–7):
```typescript
// ButtonPrimary.tsx lines 1–3 — директива client + type-only импорт
'use client';

import type { ReactNode } from 'react';

// Header.tsx lines 1–7 — полный набор импортов client компонента
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
```

**Const hex-переменные pattern** (ButtonPrimary.tsx lines 5–6, Header.tsx lines 30–32):
```typescript
// ButtonPrimary.tsx lines 5–6 — именованные const для цветов (Tailwind v4 caveat)
const BG_DEFAULT = '#F26522';
const BG_HOVER = '#D4541A';

// Header.tsx lines 30–32 — то же для нескольких состояний
const NAV_DEFAULT = 'rgba(255,255,255,0.8)';
const NAV_ACTIVE = '#FFFFFF';
const ACCENT = '#F26522';
```

**Inline-hover pattern** (ButtonPrimary.tsx lines 32–37):
```typescript
// ButtonPrimary.tsx lines 32–37 — hover через onMouseEnter/onMouseLeave (v4 caveat)
style={{ backgroundColor: BG_DEFAULT }}
onMouseEnter={(e) => {
  e.currentTarget.style.backgroundColor = BG_HOVER;
}}
onMouseLeave={(e) => {
  e.currentTarget.style.backgroundColor = BG_DEFAULT;
}}
```

**useState pattern** (Header.tsx lines 35–37):
```typescript
// Header.tsx lines 35–37 — несколько useState в одном client компоненте
const [scrolled, setScrolled] = useState(false);
const [menuOpen, setMenuOpen] = useState(false);
```

**Применение к Calculator.tsx:**
```typescript
// Шаблон состояний калькулятора (по аналогии с Header.tsx)
const [selectedSlug, setSelectedSlug] = useState<string>('');
const [months, setMonths] = useState<number>(1);

// Вычисленное значение — без useState, просто derived value:
const selectedItem = EQUIPMENT.find((e) => e.slug === selectedSlug) ?? null;
const total = selectedItem ? selectedItem.monthlyRateRub * months : null;
```

**Focus-ring inline style pattern** (Header.tsx lines 92–93):
```typescript
// Header.tsx lines 92–93 — focus-visible через Tailwind utility (client component)
className="... focus-visible:outline-2 focus-visible:outline-[#F26522]"
// Но для <select> и <input type="range"> использовать inline style в onFocus/onBlur
// по аналогии с onMouseEnter/Leave (UI-SPEC §Calculator selects caveat)
```

---

### `components/ui/ButtonSecondary.tsx` (ui-component, client)

**Аналог:** `components/ui/ButtonPrimary.tsx` (все строки) — точное совпадение роли и data flow.

**Полный аналог для копирования** (ButtonPrimary.tsx lines 1–42):
```typescript
// ButtonPrimary.tsx lines 1–42 — ПОЛНОСТЬЮ скопировать структуру, изменить визуал
'use client';

import type { ReactNode } from 'react';

const BG_DEFAULT = '#F26522';       // → заменить на 'transparent'
const BG_HOVER = '#D4541A';         // → заменить на 'rgba(242, 101, 34, 0.08)'

type ButtonPrimaryProps = {         // → переименовать в ButtonSecondaryProps
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
};

export function ButtonPrimary({     // → переименовать в ButtonSecondary
  children,
  className = '',
  type = 'button',
}: ButtonPrimaryProps) {
  return (
    <button
      type={type}
      className={`h-12 md:h-[52px] min-w-[160px] px-8 rounded-[6px]
        text-[16px] font-bold cursor-pointer transition-colors duration-150
        border-2 border-[#F26522] ${className}`}   // добавить border, убрать bg из className
      style={{ backgroundColor: BG_DEFAULT, color: '#F26522' }}  // text: orange
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = BG_HOVER;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = BG_DEFAULT;
      }}
    >
      {children}
    </button>
  );
}
```

**Добавить href-prop** — ButtonPrimary сейчас не поддерживает `href`. ButtonSecondary нужен для ссылок ("Подробнее о технике" → `/catalog/[slug]`). Решение: добавить опциональный `href` prop, при наличии которого рендерить `<a>` вместо `<button>` (ссылка наследует все стили):
```typescript
// Добавить к обоим Button-компонентам:
type ButtonSecondaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  href?: string;   // при наличии → рендерить <a href={href}>
};
```

---

### `app/globals.css` (config — расширение)

**Аналог:** `app/globals.css` (все строки) — изменяемый файл.

**Существующая структура** (globals.css lines 1–55):
```css
/* globals.css lines 1–19 — @theme inline с дизайн-токенами */
@theme inline {
  --color-primary: #0F2A47;
  --color-accent: #F26522;
  /* ... */
}

/* globals.css lines 22–34 — :root зеркало для var(--color-*) в client компонентах */
:root {
  --color-primary: #0F2A47;
  --color-accent: #F26522;
  /* ... */
}
```

**Добавить в globals.css** — новые токены и reduced-motion для карточек/калькулятора (UI-SPEC §Motion, §Accessibility Contract):
```css
/* Добавить после :root блока — reduced-motion (UI-SPEC §Accessibility Contract) */
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
    animation: none !important;
  }
}

/* Slider thumb styling — невозможно через Tailwind utilities */
input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #0F2A47;
  border: 2px solid #FFFFFF;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  cursor: pointer;
}
input[type='range']::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #0F2A47;
  border: 2px solid #FFFFFF;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  cursor: pointer;
}
input[type='range']:focus-visible::-webkit-slider-thumb {
  outline: 2px solid #F26522;
  outline-offset: 2px;
}
```

**Новые цветовые токены** — UI-SPEC Phase 2 добавляет цвета, которых нет в Phase 1 globals.css:
```css
/* Добавить в @theme inline И в :root: */
--color-secondary-text: #5A6B7B;   /* функциональный вторичный текст */
--color-card-border: #E2E8F0;       /* граница карточки по умолчанию */
--color-card-border-hover: #B0BEC5; /* граница карточки при hover */
--color-stripe: #EEF1F5;            /* зебра-полоса таблицы характеристик */
--color-accent-hover: #D4541A;      /* hover CTA (уже используется в ButtonPrimary const) */
```

---

## Shared Patterns

### Tailwind v4 Caveat — Hardcoded Hex
**Источник:** `components/ui/ButtonPrimary.tsx` lines 5–6 + `components/layout/Header.tsx` lines 30–32
**Применять:** ко всем файлам с цветами

**Правило:** никогда `text-[--color-primary]` или `bg-[--my-var]` в `.tsx`. Всегда:
- Статические состояния → `text-[#0F2A47]`, `bg-[#F26522]` (Tailwind arbitrary values)
- Hover/focus, которые нельзя выразить классом → `style={{ ... }}` с `onMouseEnter`/`onMouseLeave`
- Для серверных компонентов hover → Tailwind `group-hover:border-[#B0BEC5]` (CSS-only, без JS)

```typescript
// ButtonPrimary.tsx lines 5–6, 31–37 — канонический паттерн
const BG_DEFAULT = '#F26522';
const BG_HOVER = '#D4541A';
// ...
style={{ backgroundColor: BG_DEFAULT }}
onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BG_HOVER; }}
onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = BG_DEFAULT; }}
```

### Container Pattern
**Источник:** `app/page.tsx` line 10 + `components/layout/Header.tsx` line 71 + `components/layout/Footer.tsx` line 32
**Применять:** к каждой секции/странице в фазе 2

```typescript
// page.tsx line 10 — обёртка <main>
<main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-12 md:py-16">

// Header.tsx line 71 — обёртка внутри компонента
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 h-full flex items-center justify-between">

// Footer.tsx line 32 — обёртка с vertical padding
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-12">
```

### Server Component Import Pattern
**Источник:** `components/layout/Footer.tsx` lines 16–17
**Применять:** к `EquipmentCard.tsx`, `app/catalog/page.tsx`, `app/catalog/[slug]/page.tsx`

```typescript
// Footer.tsx lines 16–17 — импорты серверного компонента (без 'use client')
import Link from 'next/link';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
```

### Metadata Pattern
**Источник:** `app/layout.tsx` lines 15–18
**Применять:** к `app/catalog/page.tsx` (статическая metadata) и `app/catalog/[slug]/page.tsx` (generateMetadata)

```typescript
// layout.tsx lines 15–18 — статический export const metadata
export const metadata: Metadata = {
  title: 'Аренда строительной техники — краны, буровые установки',
  description: 'Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии.',
};
```

### Price Formatting Pattern
**Источник:** UI-SPEC §Price Formatting Contract — нет существующего аналога в коде; реализовать как утилиту:
```typescript
// Новая утилита — нет аналога, реализовать по контракту UI-SPEC
const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const formatPrice = (rub: number) => fmt.format(rub); // → "350 000" (с неразрывным пробелом)
```

---

## No Analog Found

| Файл | Role | Data Flow | Причина |
|------|------|-----------|---------|
| `app/catalog/[slug]/page.tsx` → generateStaticParams | utility | static-generation | Нет динамических маршрутов в кодовой базе — первый `[slug]` паттерн |
| `app/catalog/[slug]/page.tsx` → generateMetadata | utility | static-generation | Нет динамической metadata в кодовой базе |
| `data/equipment.ts` → formatPrice утилита | utility | transform | Нет форматирования денежных значений в кодовой базе |
| CSS slider styling в globals.css | config | — | Нет `<input type="range">` в кодовой базе |

Для этих случаев планировщик/исполнитель использует стандарты Next.js App Router и контракты из `02-UI-SPEC.md`.

---

## Metadata

**Область поиска аналогов:** `app/`, `components/ui/`, `components/layout/`
**Просмотрено файлов:** 5 (все `.tsx` в проекте кроме node_modules) + 1 CSS + 1 layout TS
**Дата извлечения паттернов:** 2026-06-10
