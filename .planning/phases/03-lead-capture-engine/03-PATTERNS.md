# Phase 3: Lead Capture Engine — Pattern Map

**Mapped:** 2026-06-11
**Files analyzed:** 17 new/modified files
**Analogs found:** 14 / 17 (3 have no direct analog — server action, adapters, lib utilities)

---

## File Classification

| New / Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---------------------|------|-----------|----------------|---------------|
| `components/forms/LeadForm.tsx` | UI client component | request-response | `components/catalog/Calculator.tsx` | role-match (both 'use client', form-like, useActionState ≈ useState) |
| `components/forms/CallbackForm.tsx` | UI client component | request-response | `components/catalog/Calculator.tsx` | role-match (compact client form) |
| `components/forms/CalculatorBanner.tsx` | UI client component | transform | `components/catalog/Calculator.tsx` | role-match (reads URLSearchParams, maps to EQUIPMENT) |
| `components/forms/FormSuccess.tsx` | UI client component | — | `components/catalog/CatalogEmptyState.tsx` | role-match (simple state display) |
| `components/modal/CallbackModal.tsx` | UI client component | event-driven | `components/layout/Header.tsx` | role-match (modal open/close ≈ mobile menu, Escape key, state) |
| `components/modal/FloatingCallButton.tsx` | UI client component | event-driven | `components/layout/Header.tsx` | role-match (sticky element, z-50, state/open) |
| `app/actions/submitLead.ts` | server action | request-response | — | no analog (first server action in project) |
| `lib/leads/types.ts` | utility (types) | — | `data/equipment.ts` | partial-match (typed dataset, exported types) |
| `lib/leads/schema.ts` | utility (validation) | transform | — | no analog |
| `lib/leads/orchestrator.ts` | service | fan-out | — | no analog |
| `lib/leads/adapters/email.ts` | adapter | request-response | — | no analog |
| `lib/leads/adapters/telegram.ts` | adapter | request-response | — | no analog |
| `lib/leads/adapters/sheets.ts` | adapter | request-response | — | no analog |
| `app/privacy/page.tsx` | page (RSC) | — | `app/catalog/[slug]/page.tsx` | role-match (server component page, static content) |
| `app/layout.tsx` (modified) | layout (RSC) | — | `app/layout.tsx` | exact (self, add two client component mounts) |
| `.env.local.example` | config | — | — | no analog (first env file) |
| `__tests__/leads/orchestrator.test.ts` | test | — | — | no analog (no test runner installed yet) |

---

## Pattern Assignments

### `components/forms/LeadForm.tsx` (UI client component, request-response)

**Analog:** `components/catalog/Calculator.tsx`

**'use client' + import pattern** (lines 1–21 of Calculator.tsx):
```typescript
'use client';

import { useState } from 'react';
import { EQUIPMENT, formatPrice, buildRequestHref } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
```
For LeadForm, replace useState with useActionState from 'react'; import submitLead from '@/app/actions/submitLead'.

**Input field pattern with Tailwind v4 inline hex** (lines 130–152 of Calculator.tsx):
```typescript
const INPUT_BG = '#11304E';       // dark surface; use '#FFFFFF' for light form
const INPUT_BORDER = '#24486B';   // border; use '#E2E8F0' for light form
const BORDER_FOCUS = '#F26522';   // always orange focus ring

<input
  type="text"
  style={{
    background: INPUT_BG,
    border: `1px solid ${INPUT_BORDER}`,
    color: '#FFFFFF',
    outline: 'none',
  }}
  onFocus={(e) => {
    e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
    e.currentTarget.style.outlineOffset = '2px';
  }}
  onBlur={(e) => {
    e.currentTarget.style.outline = 'none';
  }}
/>
```
Apply same onFocus/onBlur pattern to all form inputs. Light-surface form uses `#F4F6F9` bg, `#E2E8F0` border, `#1C2B3A` text.

**Disabled submit button pattern** (lines 207–227 of Calculator.tsx):
```typescript
<button
  type="submit"
  aria-disabled="true"
  style={{
    background: '#1B3A5C',
    color: 'rgba(255,255,255,0.72)',
    cursor: 'not-allowed',
    border: '1px solid #24486B',
  }}
>
```
For pending state use `background: '#8899AA'` (UI-SPEC disabled color), not navy.

**Container pattern** (line 73 of Header.tsx / line 10 of page.tsx):
```tsx
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
```

**Section anchor + scroll offset** (globals.css line 154):
```css
[id].scroll-anchor {
  scroll-margin-top: 96px;
}
```
The form section uses `id="request"` — add `className="scroll-anchor"`.

**Honeypot field** (RESEARCH Pattern 4):
```tsx
<input
  type="text"
  name="website"
  className="sr-only"
  tabIndex={-1}
  aria-hidden="true"
  autoComplete="off"
/>
<input type="hidden" name="formType" value="заявка" />
```

---

### `components/forms/CallbackForm.tsx` (UI client component, request-response)

**Analog:** `components/catalog/Calculator.tsx` (compact client component subform)

Identical patterns to LeadForm.tsx above, except:
- Only two fields: name + phone (no comment, no equipment, no months)
- `name="formType" value="звонок"`
- Rendered inside CallbackModal — no container, no section wrapper
- Same useActionState import, same input inline-hex pattern, same onFocus/onBlur

---

### `components/forms/CalculatorBanner.tsx` (UI client component, transform)

**Analog:** `components/catalog/Calculator.tsx` (reads EQUIPMENT dataset to map slugs)

**Dataset lookup pattern** (lines 50–54 of Calculator.tsx):
```typescript
const selectedItem = EQUIPMENT.find((e) => e.slug === selectedSlug) ?? null;
const total =
  selectedItem && selectedItem.monthlyRateRub != null
    ? selectedItem.monthlyRateRub * months
    : null;
```

For the banner, read URLSearchParams on the client (no SSR access to location.search):
```typescript
'use client';
import { useEffect, useState } from 'react';
import { EQUIPMENT, formatPrice } from '@/data/equipment';

export function CalculatorBanner() {
  const [item, setItem] = useState<typeof EQUIPMENT[number] | null>(null);
  const [months, setMonths] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('equipment');
    const m = Number(params.get('months'));
    const found = EQUIPMENT.find((e) => e.slug === slug) ?? null;
    setItem(found);
    setMonths(Number.isInteger(m) && m > 0 ? m : null);
  }, []);

  if (!item || !months) return null;
  // ... render banner
}
```
Validate slug against EQUIPMENT (T-02-06): `EQUIPMENT.find((e) => e.slug === slug)` — never trust raw param.

---

### `components/forms/FormSuccess.tsx` (UI client component, display state)

**Analog:** `components/catalog/CatalogEmptyState.tsx`

**Simple server component structure** (full CatalogEmptyState.tsx):
```typescript
// No 'use client' — pure display. FormSuccess can be same pattern.
import { CheckCircle } from 'lucide-react'; // replace HardHat with success icon

export function FormSuccess({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <CheckCircle size={48} color="#22C55E" aria-hidden="true" className="mb-4" />
      <h3 className="text-[24px] font-bold leading-[1.25] text-[#1C2B3A] mb-3">
        Заявка отправлена
      </h3>
      <p className="text-[16px] leading-[1.6] text-[#5A6B7B] max-w-[480px]">
        {message}
      </p>
    </div>
  );
}
```

---

### `components/modal/CallbackModal.tsx` (UI client component, event-driven)

**Analog:** `components/layout/Header.tsx` (state management, Escape key, overlay click)

**useEffect + Escape close pattern** (lines 54–63 of Header.tsx):
```typescript
useEffect(() => {
  if (!menuOpen) return;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setMenuOpen(false);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}, [menuOpen]);
```
Apply same pattern for modal: `if (!isOpen) return; ... if (e.key === 'Escape') onClose()`.

**z-index and position pattern** (lines 117–120 of Header.tsx):
```typescript
<div
  id="mobile-menu"
  className="lg:hidden absolute top-full left-0 right-0"
  style={{ background: '#0A1F38', borderTop: '1px solid #24486B' }}
>
```
Modal uses `fixed inset-0 z-50` for overlay, modal panel with `z-[60]`.

**Tailwind v4 inline hex for modal panel** (consistent with Calculator.tsx panel style, lines 101–103):
```typescript
<div
  className="relative overflow-hidden rounded-[14px] p-6"
  style={{ background: '#0A1F38', border: '1px solid #24486B' }}
>
```

**Native `<dialog>` pattern** (RESEARCH Pattern modal):
```typescript
'use client';
import { useEffect, useRef } from 'react';

export function CallbackModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) dialog.showModal();   // built-in focus-trap
    else dialog.close();
  }, [isOpen]);

  const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();   // close on backdrop click
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleClick}
      aria-modal="true"
      aria-labelledby="modal-title"
      style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '32px' }}
    >
      {/* children */}
    </dialog>
  );
}
```

---

### `components/modal/FloatingCallButton.tsx` (UI client component, event-driven)

**Analog:** `components/layout/Header.tsx` (sticky element, z-50, inline hex colors)

**Sticky element + z-index pattern** (lines 66–72 of Header.tsx):
```typescript
<header
  className="sticky top-0 z-50 h-[60px] lg:h-[72px] transition-shadow duration-300"
  style={{
    background: '#0F2A47',
    boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.35)' : 'none',
  }}
>
```
FloatingCallButton uses `fixed bottom-6 right-6 z-40` (below modal z-50).

**ButtonPrimary reuse pattern** (line 99 of Header.tsx):
```typescript
<ButtonPrimary href="/#request">Оставить заявку</ButtonPrimary>
```
FloatingCallButton uses `<ButtonPrimary type="button" onClick={openModal}>Заказать звонок</ButtonPrimary>` — no href, onClick triggers modal state.

**Hardcoded hex inline style for non-Tailwind dynamic states** (lines 43–52 of ButtonPrimary.tsx):
```typescript
const sharedProps = {
  style: { backgroundColor: BG_DEFAULT, ...FOCUS_RING },
  onMouseEnter: (e) => { e.currentTarget.style.backgroundColor = BG_HOVER; },
  onMouseLeave: (e) => { e.currentTarget.style.backgroundColor = BG_DEFAULT; },
};
```

---

### `app/layout.tsx` (modified — add FloatingCallButton + modal state)

**Analog:** `app/layout.tsx` (self — exact match, modify in-place)

**Current layout shell** (full file, 45 lines):
```typescript
import type { Metadata } from 'next';
import { Inter, Oswald } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

// ...font setup...

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${inter.variable} ${oswald.variable}`}>
      <body className="font-sans antialiased bg-[#F4F6F9] text-[#1C2B3A]">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
```

**What to add:** A client wrapper component that holds `isModalOpen` state and renders both `FloatingCallButton` and `CallbackModal`. The layout itself stays a server component — the wrapper is the 'use client' boundary. Pattern mirrors how Header is a client component mounted in the server layout.

```typescript
// New client component: components/modal/ModalRoot.tsx
'use client';
import { useState } from 'react';
import { FloatingCallButton } from './FloatingCallButton';
import { CallbackModal } from './CallbackModal';

export function ModalRoot() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <FloatingCallButton onOpen={() => setOpen(true)} />
      <CallbackModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  );
}
```

Then in layout.tsx:
```typescript
import { ModalRoot } from '@/components/modal/ModalRoot';
// inside <body>: <ModalRoot /> after <Footer />
```

---

### `app/actions/submitLead.ts` (server action, request-response)

**No direct analog** — first server action in project. Follow RESEARCH Pattern 1 precisely.

**'use server' + FormState type** (RESEARCH lines 214–247):
```typescript
'use server';
import { z } from 'zod';
import { leadSchemaFull, leadSchemaCallback } from '@/lib/leads/schema';
import { orchestrateLead } from '@/lib/leads/orchestrator';

export type FormState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string }
  | { status: 'validation'; errors: Record<string, string[]> };

export async function submitLead(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  // Honeypot check first (before any Zod parsing)
  if (formData.get('website')) return { status: 'error', message: 'Spam detected' };

  const formType = formData.get('formType') as string;
  const schema = formType === 'звонок' ? leadSchemaCallback : leadSchemaFull;

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: 'validation',
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  return orchestrateLead(parsed.data);
}
```
**Path alias:** `@/` maps to project root (tsconfig.json line 23: `"@/*": ["./*"]`).

---

### `lib/leads/types.ts` (utility/types)

**Analog:** `data/equipment.ts` (exported TypeScript types, `as const`, typed dataset)

**Export pattern** (lines 14–34 of equipment.ts):
```typescript
export type EquipmentType = 'crane' | 'drilling' | 'special';

export type Equipment = {
  slug: string;
  name: string;
  // ...
};
```
For leads:
```typescript
export type FormType = 'заявка' | 'звонок';

export type LeadPayloadFull = {
  formType: 'заявка';
  name: string;
  phone: string;
  comment?: string;
  equipment?: string;
  months?: number;
  estimatedCost?: string;
  sourcePage: string;
};

export type LeadPayloadCallback = {
  formType: 'звонок';
  name: string;
  phone: string;
  sourcePage: string;
};

export type LeadPayload = LeadPayloadFull | LeadPayloadCallback;
```
No 'use client' — pure TypeScript types file, no directives needed.

---

### `lib/leads/schema.ts` (utility/validation)

**No direct analog** — first Zod schema in project. Follow RESEARCH code example precisely.

Key points:
- Import: `import { z } from 'zod'` (Zod v4 has no separate @types)
- `normalizePhone()` helper before the schema
- `phoneSchema` as a reusable z.string() chain with `.transform()` then `.refine()`
- `leadSchemaFull` and `leadSchemaCallback` exported separately
- `LeadPayload` type exported as `z.infer<>` union

---

### `lib/leads/orchestrator.ts` (service, fan-out)

**No direct analog.** Follow RESEARCH Pattern 2 precisely.

```typescript
import { sendEmail } from './adapters/email';
import { sendTelegram } from './adapters/telegram';
import { appendSheets } from './adapters/sheets';
import type { LeadPayload } from './types';
import type { FormState } from '@/app/actions/submitLead';

export async function orchestrateLead(payload: LeadPayload): Promise<FormState> {
  const results = await Promise.allSettled([
    sendEmail(payload),
    sendTelegram(payload),
    appendSheets(payload),
  ]);

  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error(`Channel ${i} failed:`, r.reason);
  });

  const anySuccess = results.some((r) => r.status === 'fulfilled');
  if (anySuccess) return { status: 'success' };
  return {
    status: 'error',
    message: 'Не удалось отправить заявку. Позвоните напрямую: +7 993 290 1611',
  };
}
```
D-18 note: 3 channels only (email + Telegram + Sheets). MAX slot is reserved but not wired — add `sendMax(payload)` to the array when the adapter is implemented.

---

### `lib/leads/adapters/email.ts`, `telegram.ts`, `sheets.ts` (adapters, request-response)

**No direct analog** — first external API calls in project. Follow RESEARCH channel code examples.

**Shared graceful-skip pattern** (RESEARCH Pattern 3, applies to all 3 adapters):
```typescript
export async function sendTelegram(payload: LeadPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.log('[dev-sink:telegram]', payload);  // D-15: visible in dev
    return;                                        // graceful skip — D-13
  }
  // real fetch call...
}
```
All three adapters follow this exact guard pattern. The orchestrator's `Promise.allSettled` treats a graceful-skip `return` as a fulfilled promise — this is intentional.

**Google Sheets critical gotcha** (RESEARCH lines 454–457):
```typescript
const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
// MUST be done — env stores literal backslash-n, not newline character
```

---

### `app/privacy/page.tsx` (page/RSC, static content)

**Analog:** `app/catalog/[slug]/page.tsx` (server component page, metadata export, container pattern)

**Page + metadata export pattern** (lines 34–44 of slug/page.tsx):
```typescript
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Политика конфиденциальности — аренда строительной техники',
    description: 'Политика обработки персональных данных в соответствии с 152-ФЗ.',
  };
}

export default function PrivacyPage() {
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-14 md:pb-20">
      {/* prose content */}
    </main>
  );
}
```
Privacy page is static RSC — no 'use client', no async params, same container class as detail page.

**Breadcrumb pattern** (lines 58–64 of slug/page.tsx):
```typescript
<nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 mb-6 text-[13px]">
  <Link href="/" className="transition-colors hover:text-[#F26522]" style={{ color: '#5A6B7B' }}>
    Главная
  </Link>
  <ChevronRight size={14} style={{ color: '#B0BEC5' }} aria-hidden="true" />
  <span style={{ color: '#1C2B3A' }}>Политика конфиденциальности</span>
</nav>
```

---

### `.env.local.example` (config)

No analog — first env config file. Structure follows RESEARCH §Env vars for each channel.

```
# Telegram Bot
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

# Google Sheets (service account)
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=
GOOGLE_SHEET_NAME=Лиды

# Email (SMTP)
EMAIL_SMTP_HOST=
EMAIL_SMTP_PORT=465
EMAIL_SMTP_USER=
EMAIL_SMTP_PASS=
EMAIL_FROM=
EMAIL_TO=
```

---

### `__tests__/leads/orchestrator.test.ts` (test)

No analog — no test runner installed. Must add vitest or jest to devDependencies first.

RESEARCH D-15: unit tests cover `Promise.allSettled` fan-out logic, validation (valid/invalid phone), partial failure (1 of 3 channels rejects → success), and full failure (all reject → error message with phone number).

---

## Shared Patterns

### 'use client' boundary declaration
**Source:** `components/ui/ButtonPrimary.tsx` line 1, `components/catalog/Calculator.tsx` line 1, `components/layout/Header.tsx` line 1
**Apply to:** LeadForm, CallbackForm, CalculatorBanner, CallbackModal, FloatingCallButton, ModalRoot
```typescript
'use client';
```
Server components (EquipmentCard, Footer, PrivacyPage, lib/leads/*) must NOT have this directive.

### Tailwind v4 inline-hex color pattern
**Source:** `components/ui/ButtonPrimary.tsx` lines 5–8, 43–52
**Apply to:** All client components with dynamic colors
```typescript
// Named constants at top of file — never string literals inline in JSX
const BG_DEFAULT = '#F26522';
const BG_HOVER = '#D4541A';
// ...
style={{ backgroundColor: BG_DEFAULT }}
onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BG_HOVER; }}
onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = BG_DEFAULT; }}
```
Never `bg-[--color-accent]` or `hover:bg-[--color-accent]` in .tsx files.

### Focus ring pattern (WCAG keyboard nav)
**Source:** `components/ui/ButtonPrimary.tsx` lines 22–25
**Apply to:** All interactive elements (inputs, buttons, links) in new components
```typescript
const FOCUS_RING = {
  outline: '2px solid #F26522',
  outlineOffset: '2px',
} as const;
```
For inputs: apply via onFocus/onBlur event handlers (see Calculator.tsx pattern above).
For buttons/links: use `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F26522]` Tailwind class (this is a static class, not a CSS var — safe in v4).

### Path alias import
**Source:** `tsconfig.json` line 23 — `"@/*": ["./*"]`
**Apply to:** All new files
```typescript
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { EQUIPMENT } from '@/data/equipment';
import { submitLead } from '@/app/actions/submitLead';
```
Never relative `../../` imports unless within the same directory.

### Container class
**Source:** `app/page.tsx` line 10, `components/layout/Header.tsx` line 73, `components/layout/Footer.tsx` line 32
**Apply to:** All page sections and the `#request` form section
```tsx
<div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
```

### Color palette constants (hardcoded hex)
**Source:** `app/globals.css` lines 1–55 (theme tokens), `components/layout/Header.tsx` lines 32–34
**Apply to:** All new components
```typescript
// Key colors — always hardcoded hex in TSX:
// Navy primary:    #0F2A47
// Navy panel:      #0A1F38 (deeper, for panel bg)
// Navy secondary:  #1A3A5C
// Panel surface:   #11304E
// Panel border:    #24486B
// Orange accent:   #F26522 (CTA only — D-17)
// Orange hover:    #D4541A
// Surface bg:      #F4F6F9
// Main text:       #1C2B3A
// Secondary text:  #5A6B7B
// Muted text:      #8899AA
// Error:           #DC2626
// White:           #FFFFFF
```

### lucide-react icon import
**Source:** `components/catalog/CatalogEmptyState.tsx` line 11, `components/layout/Header.tsx` line 6
**Apply to:** FormSuccess, FloatingCallButton (Phone icon), CallbackModal (X close button)
```typescript
import { Phone, X, CheckCircle } from 'lucide-react';
```

### Scroll-anchor for section with ID
**Source:** `app/globals.css` lines 154–156, `components/catalog/Calculator.tsx` line 66
**Apply to:** `#request` section in `app/page.tsx`
```tsx
<section
  id="request"
  className="scroll-anchor ..."
  aria-label="Форма заявки"
>
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `app/actions/submitLead.ts` | server action | request-response | First 'use server' file in project |
| `lib/leads/schema.ts` | utility/validation | transform | No Zod usage exists yet |
| `lib/leads/orchestrator.ts` | service | fan-out | No multi-channel fan-out pattern exists |
| `lib/leads/adapters/*.ts` | adapters | request-response | No external API calls exist yet |
| `__tests__/leads/orchestrator.test.ts` | test | — | No tests exist; no test runner installed |

For these files, RESEARCH.md patterns are the primary reference (Patterns 1–4, channel code examples).

---

## Metadata

**Analog search scope:** `components/`, `app/`, `data/`, project root
**Files scanned:** 12 source files read directly
**Pattern extraction date:** 2026-06-11
