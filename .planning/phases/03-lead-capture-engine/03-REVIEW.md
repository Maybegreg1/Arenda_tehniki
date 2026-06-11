---
phase: 03-lead-capture-engine
reviewed: 2026-06-12T00:00:00Z
depth: standard
files_reviewed: 24
files_reviewed_list:
  - app/actions/submitLead.ts
  - app/globals.css
  - app/layout.tsx
  - app/page.tsx
  - app/privacy/page.tsx
  - components/forms/CalculatorBanner.tsx
  - components/forms/CallbackForm.tsx
  - components/forms/FormError.tsx
  - components/forms/FormSuccess.tsx
  - components/forms/LeadForm.tsx
  - components/modal/CallbackModal.tsx
  - components/modal/FloatingCallButton.tsx
  - components/modal/ModalRoot.tsx
  - lib/leads/adapters/email.ts
  - lib/leads/adapters/index.ts
  - lib/leads/adapters/sheets.ts
  - lib/leads/adapters/telegram.ts
  - lib/leads/format.ts
  - lib/leads/orchestrator.ts
  - lib/leads/schema.ts
  - lib/leads/types.ts
  - __tests__/leads/normalize-phone.smoke.test.ts
  - __tests__/leads/orchestrator.test.ts
  - __tests__/leads/schema-format.test.ts
  - __tests__/leads/schema.test.ts
  - __tests__/leads/adapters-skip.test.ts  # added by CR-fix commit ae136f9 (CR-01/CR-02 coverage); not in original review scope
findings:
  critical: 2
  warning: 7
  info: 6
  total: 15
status: blockers_resolved
resolution:
  fixed_commit: ae136f9
  fixed: [CR-01, CR-02, WR-04, WR-05, WR-07, IN-01]
  deferred: [WR-01, WR-02, WR-03, WR-06, IN-02, IN-03, IN-04, IN-05, IN-06]
---

# Phase 3: Code Review Report

**Reviewed:** 2026-06-12
**Depth:** standard
**Files Reviewed:** 24
**Status:** issues_found

## Summary

Reviewed the Phase 3 lead-capture engine: TypeScript contracts → channel adapters (email/Telegram/Sheets) → `Promise.allSettled` orchestrator → `submitLead` Server Action with honeypot + Zod, plus the two forms, the native-`<dialog>` modal, the calculator banner, and the `/privacy` page.

The security posture the phase set out to achieve is mostly met: secrets are read only from server-side `process.env` with no `NEXT_PUBLIC_` leakage; honeypot fires before Zod parse and before orchestration; Zod `z.literal` discriminators reject forged `formType`; `escapeHtml` covers the Telegram/email HTML injection surface; the `GOOGLE_PRIVATE_KEY` `\n` un-escape is present and correct; and `Promise.allSettled` genuinely isolates a single channel's failure.

However, two correctness defects undermine the phase's single business goal — capturing leads:

1. **CR-01 (BLOCKER):** The orchestrator cannot distinguish a graceful-skip (no credentials) from a real delivery. Both resolve `void`. If production launches with any channel's env vars missing/misconfigured — the *normal* state for every channel until Phase 5 wiring — `Promise.allSettled` reports `fulfilled`, the user sees "Заявка принята," and the lead exists only in an ephemeral server log. Silent lead loss, exactly the failure this site was built to prevent.

2. **CR-02 (BLOCKER):** The graceful-skip dev-sink logs the **entire payload** — name + phone (PII) — via `console.log` in all three adapters. This directly contradicts the phase's stated privacy contract (T-03-05: "PII НЕ логируется") and, combined with CR-01, is the *only* place a skipped-channel lead is recorded — so PII lands in logs precisely when the engine is misconfigured in production.

Plus seven warnings (dead `message` field rendered nowhere, `normalizePhone` false-positives that fabricate `+7` numbers from non-phone input, an unused-export / dead-variable cluster, a phone-number format inconsistency between the orchestrator and the UI, a privacy-policy claim contradicted by the architecture, and a stale-`onSuccess`-closure risk in the modal) and six info items.

---

## Resolution (2026-06-12, commit `ae136f9`)

**Both blockers fixed + four warnings + one info, with tests. Re-verified: vitest 43/43, build green.**

### Fixed

- **CR-01 (BLOCKER) — silent lead loss:** channel contract changed from `Promise<void>` to `Promise<ChannelResult>` (`{ channel, delivered }`) in `lib/leads/types.ts`; all three adapters now return `delivered:false` on graceful-skip and `delivered:true` after a real send. `orchestrateLead` counts success only on `delivered === true`. In production an all-skip returns the fallback-phone error instead of a fake success. Dev (`NODE_ENV !== 'production'`) keeps the local dev-sink affordance but logs an explicit `console.warn` — never silent. New tests cover all-skip→error (prod), all-skip→success (dev), and mixed skip+delivered→success.
- **CR-02 (BLOCKER) — PII in logs:** all three adapter skip branches log a non-PII marker (`'[dev-sink:email] skipped (no SMTP credentials)'`) instead of the payload. New `adapters-skip.test.ts` asserts the logged text contains neither the name nor the phone.
- **WR-04 — fallback phone:** centralized in `lib/leads/constants.ts` (`FALLBACK_PHONE_DISPLAY` / `FALLBACK_PHONE_E164`); orchestrator message and `FormError` now share one source; the malformed `+7 993 290 1611` grouping is gone.
- **WR-05 — /privacy cross-border:** §6/§7 now disclose third-party notification/storage processors (messaging + cloud spreadsheet) and cross-border transfer under 152-FZ Art. 12, replacing the false "no transfer" claim, with a bracketed legal-review marker.
- **WR-07 — modal stale success:** `CallbackForm` is keyed on `isOpen`, so reopening after a successful submit starts a fresh form. This also resolves the WR-06 sub-issue (focus lost on reopen-after-success, since the name input now exists again).
- **IN-01** — merged duplicate type imports in the orchestrator.

### Deferred (non-blocking, tracked for a follow-up hardening pass)

- **WR-02 — `normalizePhone` accepts implausible numbers** (e.g. `0000000000`). NOT fixed as the reviewer suggested: the proposed `/^\+79\d{9}$/` would **reject Kazakhstan mobiles**, which start `+77…`, and this business serves Kazakhstan. A correct fix needs an RU+KZ-aware rule; deferred rather than risk dropping valid KZ leads. Impact is garbage-in on a free-text field, not lead loss.
- **WR-01 — `FormState.message` unrendered:** the real risk (phone drift) is resolved by WR-04's shared constant. The field is kept as the canonical string for logs/tests; `FormError` remains the presentational source of truth (rendering `message` too would double the text).
- **WR-03 (dead-code dup), WR-06 (50ms focus `setTimeout` — works today; the approved modal behavior was left intact to avoid regressing it), IN-02..IN-06** (cast smells, `equipment` server-side `z.enum`, `secure` env toggle, `escapeHtml` single-quote) — minor quality items for a later pass; none affect Phase 3 goal achievement.

---

## Critical Issues

### CR-01: Graceful-skip is indistinguishable from delivery — silent lead loss when channels are unconfigured

**File:** `lib/leads/orchestrator.ts:19-35`, `lib/leads/adapters/email.ts:21-24`, `lib/leads/adapters/telegram.ts:17-20`, `lib/leads/adapters/sheets.ts:23-26`

**Issue:**
Every adapter returns `Promise<void>` and uses the same shape: if credentials are absent, `console.log('[dev-sink:...]', payload); return;`. A bare `return` resolves the promise as **fulfilled**. The orchestrator's success test is:

```ts
const anySuccess = results.some((r) => r.status === 'fulfilled');
if (anySuccess) return { status: 'success' };
```

A graceful-skip is therefore counted as a success. Consequence chain:

- Until Phase 5 wires real tokens (per D-13), *all three* channels skip. So in any deploy before that — including the first production deploy, a preview deploy, or any environment where a single env var is typo'd — `submitLead` returns `{ status: 'success' }` and the form shows "Заявка принята / Свяжемся в течение рабочего дня."
- The only record of that lead is `console.log` output. On Vercel/serverless this is ephemeral and frequently unmonitored; the lead is effectively lost.
- This defeats the entire premise of the phase ("захват заявок, которого нет на текущем сайте") and is invisible: no error surfaces to the user or the operator.

The plan's `must_haves` even encodes the dangerous half ("Без реальных кредов канал делает graceful skip ... форма успешна") without the counterpart that a *fully* unconfigured engine must NOT report success. The unit tests reinforce the blind spot: `orchestrator.test.ts` only ever mocks channels that explicitly resolve/reject, never the "all three skipped" production-misconfig case.

**Fix:**
Make adapters report a tri-state so the orchestrator can tell *delivered* from *skipped*. Minimal version — change the channel contract from `Promise<void>` to a result with a `delivered` flag:

```ts
// types.ts
export type ChannelResult = { channel: string; delivered: boolean };

// each adapter, skip branch:
if (!host || !user || !pass || !to) {
  console.log('[dev-sink:email]'); // see CR-02 — do not log payload
  return { channel: 'email', delivered: false };
}
// ... after successful send:
return { channel: 'email', delivered: true };
```

```ts
// orchestrator.ts
const results = await Promise.allSettled(ACTIVE_CHANNELS.map((send) => send(payload)));
const delivered = results.some(
  (r) => r.status === 'fulfilled' && r.value.delivered === true,
);
if (delivered) return { status: 'success' };
return { status: 'error', message: 'Не удалось отправить заявку. Позвоните напрямую: +7 993 290 1611' };
```

In dev (no creds at all) this would now surface the fallback-phone error instead of a fake success — which is the correct, honest behavior. If a dev-only "treat skip as success locally" affordance is desired, gate it explicitly on `process.env.NODE_ENV !== 'production'`, never silently. Add a test: all channels skip → `status: 'error'` in production mode.

---

### CR-02: Dev-sink logs full PII payload (name + phone) — contradicts the phase privacy contract

**File:** `lib/leads/adapters/email.ts:22`, `lib/leads/adapters/telegram.ts:18`, `lib/leads/adapters/sheets.ts:24`

**Issue:**
All three graceful-skip branches log the complete lead payload:

```ts
console.log('[dev-sink:email]', payload);     // email.ts:22
console.log('[dev-sink:telegram]', payload);  // telegram.ts:18
console.log('[dev-sink:sheets]', payload);    // sheets.ts:24
```

`payload` contains `name` and `phone` — personal data under 152-ФЗ, the very law the new `/privacy` page is built around. The phase threat model claims the opposite: T-03-05 "Логируется только `r.reason` ... НЕ payload — PII не утекает в prod-логи." That mitigation was applied to the orchestrator's `console.error` (which correctly logs only `r.reason`, see `orchestrator.ts:27`) but **not** to the adapters' dev-sink, which is where the payload actually leaks.

This is not purely theoretical: because of CR-01, the skip branch runs in production whenever a channel is unconfigured, so real visitor names and phone numbers are written to production logs. `/privacy` §10 promises "организационные и технические меры для защиты персональных данных," and logging PII to stdout undercuts that.

**Fix:**
Do not log the payload. Log only a non-PII marker so the skip is still observable in dev:

```ts
// email.ts
if (!host || !user || !pass || !to) {
  console.log('[dev-sink:email] skipped (no SMTP credentials)');
  return; // (or the ChannelResult from CR-01)
}
```

If a developer genuinely needs to see the payload locally, gate it behind an explicit dev flag and never let it run when `NODE_ENV === 'production'`. Apply the same change to all three adapters.

---

## Warnings

### WR-01: `FormState.message` is computed but never rendered — error UI is hardcoded, and "Spam detected" is dead text

**File:** `lib/leads/orchestrator.ts:38-41`, `app/actions/submitLead.ts:26`, `components/forms/LeadForm.tsx:238`, `components/forms/CallbackForm.tsx:196`

**Issue:**
The Server Action and orchestrator carefully build `{ status: 'error'; message: string }` in three places (honeypot `'Spam detected'`, orchestrator full-failure phone text). But both consumers render a **static** component and ignore `state.message`:

```tsx
{state.status === 'error' && <FormError />}   // LeadForm.tsx:238, CallbackForm.tsx:196
```

`FormError` takes no props and hardcodes its own copy. So:
- The orchestrator's `message` string (with the fallback phone) is dead data — the phone the user actually sees comes from `FormError.tsx:62`, a *different* literal (see WR-04).
- The honeypot's `'Spam detected'` is never shown (harmless for bots, but it means the `message` field is doing nothing).

This is a latent correctness trap: a future dev who edits the orchestrator's phone number will reasonably expect the UI to update, and it won't. Either render `state.message` (`<FormError message={state.message} />`) or drop `message` from the `error` variant and document that the copy lives in `FormError`. As written the two sources can silently diverge — and already have.

**Fix:**
Pick one source of truth. Recommended: make `FormError` accept the message and have the action/orchestrator own the copy:

```tsx
{state.status === 'error' && <FormError message={state.message} />}
```
…or, if `FormError` stays the source of truth, change the `error` variant to `{ status: 'error' }` and remove the unused `message` strings to prevent drift.

### WR-02: `normalizePhone` fabricates valid-looking `+7` numbers from non-phone input

**File:** `lib/leads/schema.ts:16-28`

**Issue:**
`normalizePhone` strips all non-digits, then prepends `+7` to any 10-digit run or any 11-digit run starting with 7/8. Because the subsequent `.refine(/^\+7\d{10}$/)` only checks shape, garbage that happens to contain 10 digits passes as a "valid" phone:

- `"0000000000"` → `+70000000000` (verified) — accepted, area code `000`.
- A free-text comment-like string with 10 digits embedded would also normalize. Less likely given the dedicated `phone` field, but the field accepts anything.

So the validation guarantees only "10 digits with a Russian-looking prefix," not a plausible mobile number. Manager-facing notifications can then carry unreachable numbers, and the lead looks valid while being un-actionable. Conversely, the 11-digit branch silently *drops* the first digit for any 11-digit input beginning with 7 or 8 even when that is not a country code (e.g. a landline typed with a leading area-code digit), corrupting the number.

This is a quality/robustness issue rather than a crash, but it's in the conversion-critical path, so flagging as WARNING.

**Fix:**
Tighten the post-normalization refine to reject obviously-invalid Russian mobile ranges (the national significant number for RU/KZ mobiles starts with 9): `/^\+7\d{10}$/` → `/^\+79\d{9}$/` if the business only expects mobiles, or at minimum reject `000`/`111`-style area codes. If landlines must be accepted, document that and keep `\d{10}` but add a length/format sanity check so a bare `0000000000` is not silently accepted.

### WR-03: Dead code / unused exports cluster in `CalculatorBanner` and `lib/leads/types`

**File:** `components/forms/CalculatorBanner.tsx:43-51`, `lib/leads/types.ts:14`

**Issue:**
Two distinct dead-code instances:

1. `CalculatorBanner.tsx:43-51` computes `estimatedCost` and `priceDisplay` from the **same** expression:
   ```ts
   const estimatedCost = item.monthlyRateRub != null ? `от ${formatPrice(item.monthlyRateRub)} ₽/мес` : 'Цена по запросу';
   const priceDisplay  = item.monthlyRateRub != null ? `от ${formatPrice(item.monthlyRateRub)} ₽/мес` : 'Цена по запросу';
   ```
   `estimatedCost` feeds the hidden input (line 58); `priceDisplay` feeds the visible banner (line 92). They are byte-for-byte identical — duplicated logic that will drift (one could be edited without the other). Collapse to a single `const`.

2. `lib/leads/types.ts:14` exports `FormType = 'заявка' | 'звонок'`, but no reviewed file imports it — the forms hardcode the literal in hidden inputs and the schemas re-declare `z.literal(...)`. Dead export (confirmed by grep across the reviewed set). Either consume it (e.g. type the hidden-input values) or remove it.

**Fix:**
Collapse `estimatedCost`/`priceDisplay` to one variable. Remove `FormType` or wire it into the components/schema so the discriminator has a single typed source.

### WR-04: Fallback phone number rendered three different ways — one is the wrong format

**File:** `lib/leads/orchestrator.ts:40`, `components/forms/FormError.tsx:62`, `components/forms/FormError.tsx:49`

**Issue:**
The same number appears in three inconsistent forms:
- `orchestrator.ts:40` message: `+7 993 290 1611` (groups as `…290 1611` — wrong digit grouping; the number is 290-16-11).
- `FormError.tsx:62` display text: `+7 993 290-16-11` (correct).
- `FormError.tsx:49` `tel:` href: `tel:+79932901611` (correct E.164).

The orchestrator's `…290 1611` formatting is a typo'd grouping of the same digits (it reads as 290-1611, i.e. a 7-digit local part, which is malformed for this number). It's currently invisible because of WR-01 (the message isn't rendered) — but the unit test `orchestrator.test.ts:93` asserts `toContain('+7 993 290 1611')`, locking in the malformed string. If WR-01 is fixed by rendering `state.message`, this wrong format goes live.

**Fix:**
Standardize on one canonical display string (`+7 993 290-16-11`) and one E.164 (`+79932901611`). Define them once (e.g. a `FALLBACK_PHONE` constant module) and reference everywhere; update the orchestrator message and the test assertion together.

### WR-05: `/privacy` claims "no cross-border transfer," but Telegram + Google Sheets channels transfer PII abroad

**File:** `app/privacy/page.tsx:227`, `app/privacy/page.tsx:243-251`, cross-ref `lib/leads/adapters/telegram.ts`, `lib/leads/adapters/sheets.ts`

**Issue:**
§6 of the policy states: "Обработка персональных данных осуществляется на территории Российской Федерации. Трансграничная передача персональных данных не осуществляется…" (`page.tsx:227`). But the lead engine, by design, POSTs name+phone to `api.telegram.org` (Telegram, non-RF infrastructure) and to Google Sheets via `googleapis` (Google, non-RF). §7's third-party list (`page.tsx:243-251`) does not disclose these processors either. This is a privacy/legal accuracy defect: the published policy materially misstates where personal data goes, on a site whose whole purpose is collecting that data under 152-ФЗ.

This is content, not code, but it's a factual contradiction with the implemented data flow and carries real compliance risk, so WARNING (not INFO).

**Fix:**
Either (a) reconcile the copy with reality — disclose Telegram/Google as data processors and address cross-border transfer (152-ФЗ Art. 12) — or (b) flag §6/§7 explicitly as placeholder text requiring legal review before launch (the page header already says reqs are placeholders; extend that caveat to the data-flow claims). At minimum, leave a `TODO`/comment so this isn't published verbatim.

### WR-06: Modal first-focus relies on a 50ms `setTimeout` race instead of a deterministic signal

**File:** `components/modal/CallbackModal.tsx:41-51`

**Issue:**
Focus of the name field after open is scheduled with `setTimeout(..., 50)`:
```ts
const timer = setTimeout(() => {
  const nameInput = dialogRef.current?.querySelector<HTMLInputElement>('input[name="name"]');
  nameInput?.focus();
}, 50);
```
This is a timing guess: on a slow first render (font swap, hydration, heavy page) 50ms may fire before the form's inputs are committed, and focus silently no-ops; on fast machines it works, masking the bug. It's the "replace timeouts with condition-based waiting" anti-pattern. Also, if `CallbackForm` is in its success state (`state.status === 'success'`, `CallbackForm.tsx:114`) there is no `input[name="name"]`, so the query returns null and focus is lost on reopen-after-success. Accessibility regression (first focus is part of the modal a11y contract per the file's own docstring).

**Fix:**
Drive focus from a deterministic point — e.g. focus in the same effect after `showModal()` using a ref passed to the input, or `requestAnimationFrame` after the dialog opens, and fall back to focusing the dialog/close button when the name input is absent. Avoid the fixed delay.

### WR-07: `onSuccess` not in render path but `useEffect` dep can fire stale / double on parent re-render

**File:** `components/modal/CallbackModal.tsx:146`, `components/forms/CallbackForm.tsx:48-52`

**Issue:**
`CallbackModal` renders `<CallbackForm />` with **no** `onSuccess` prop (line 146), so today the success effect is a no-op. But the wiring is fragile: `CallbackForm`'s effect runs on `[state.status, onSuccess]` and calls `onSuccess?.()` whenever `status` is `success`. If a future parent passes an inline `onSuccess={() => ...}` (the documented intent in the prop's JSDoc), the changing function identity each render will retrigger the effect, and there's no guard that it only fires once per submission. The modal also never auto-closes or resets, so a success state persists across reopen (the form is remounted only if React unmounts it — with `isOpen` toggling visibility via the dialog, the `CallbackForm` instance is **not** unmounted, so a second open shows the previous success screen). That last point is a real UX bug: open modal → submit → success → close → reopen still shows "Перезвоним в ближайшее время" with no form.

**Fix:**
Reset `CallbackForm` when the modal closes (e.g. key the form on `isOpen`, or lift the success state and clear it in `onClose`). For the effect, gate on a transition into `success` (track previous status) rather than firing on every render where `status === 'success'`, and wrap any passed `onSuccess` in `useCallback` at the call site.

---

## Info

### IN-01: Redundant duplicate `import type` lines in orchestrator

**File:** `lib/leads/orchestrator.ts:16-17`

**Issue:** `import type { LeadPayload } from './types';` and `import type { FormState } from './types';` are two statements from the same module. Cosmetic; merge into one `import type { LeadPayload, FormState } from './types';`.

**Fix:** Combine the two type imports.

### IN-02: `formType` read via unchecked `as string` cast

**File:** `app/actions/submitLead.ts:30`

**Issue:** `const formType = formData.get('formType') as string;` — `FormData.get` returns `FormEntryValue | null`. The cast hides the null/`File` case. It happens to be safe (a missing/odd `formType` falls through to `leadSchemaFull`, which then fails the `z.literal('заявка')` check and returns a clean `validation` error), so no crash — but the cast is a code smell that suppresses a real type. Prefer `String(formData.get('formType') ?? '')`.

**Fix:** Replace the assertion with a defensive coercion.

### IN-03: `parsed.error.flatten().fieldErrors as Record<string, string[]>` double-casts an already-typed value

**File:** `app/actions/submitLead.ts:38`

**Issue:** Zod's `fieldErrors` is already `Record<string, string[] | undefined>`; the `as Record<string, string[]>` widens away the `undefined`, which downstream code (`state.errors[fieldName]`) then re-guards for anyway. Harmless but redundant; the cast can mask a shape change if Zod's types evolve.

**Fix:** Drop the cast and let the `FormState.validation.errors` type accept `string[] | undefined`, or map/filter explicitly.

### IN-04: `equipment` slug accepted unvalidated by the schema (validation deferred but never enforced server-side)

**File:** `lib/leads/schema.ts:57`, cross-ref `components/forms/CalculatorBanner.tsx:32`

**Issue:** `equipment: z.string().optional()` accepts any string; the comment says it's "валидируется по EQUIPMENT downstream." The client banner does validate the slug against `EQUIPMENT` before populating the hidden field, but the Server Action does not — a crafted POST can send an arbitrary `equipment` value straight into the email/Telegram/Sheets notification. Impact is low because `escapeHtml` neutralizes markup and it's a manager-only notification, so it's INFO not WARNING — but the "downstream validation" never actually happens on the trusted side. Consider validating against the known slug set in the schema (`z.enum`) or dropping the claim.

**Fix:** `equipment: z.enum(EQUIPMENT.map(e => e.slug) as [string, ...string[]]).optional()` — or explicitly accept that it's free-text and remove the misleading comment.

### IN-05: `secure: port === 465` assumption breaks implicit-TLS on non-standard ports

**File:** `lib/leads/adapters/email.ts:30`

**Issue:** `secure: port === 465` hardcodes the implicit-TLS decision to port 465. SMTP providers using implicit TLS on other ports, or STARTTLS on 587, are handled only by coincidence. Not a defect for the documented Yandex/465 setup, but it's an undocumented constraint that will surface as a connection failure in Phase 5 if the customer's SMTP differs. Consider an explicit `EMAIL_SMTP_SECURE` env toggle.

**Fix:** Add an env-driven `secure` flag defaulting to `port === 465`.

### IN-06: `escapeHtml` does not escape single quotes — fine for current usage, brittle if reused in attributes

**File:** `lib/leads/format.ts:15-21`

**Issue:** `escapeHtml` covers `& < > "` but not `'`. All current interpolations are into element text content and a `"`-quoted email table, so this is safe today. But the helper is named generically and exported; if a future caller interpolates a value into a single-quoted HTML attribute, the missing `'` escape becomes an injection gap. Add `.replace(/'/g, '&#39;')` for defense-in-depth, or document the text-content-only contract.

**Fix:** Append single-quote escaping, or rename/document to signal text-content-only use.

---

_Reviewed: 2026-06-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
