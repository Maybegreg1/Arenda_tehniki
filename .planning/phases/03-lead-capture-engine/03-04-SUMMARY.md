---
phase: 03-lead-capture-engine
plan: "04"
subsystem: ui
tags: [react, next.js, dialog, modal, useActionState, a11y, lead-capture]

# Dependency graph
requires:
  - phase: 03-lead-capture-engine
    provides: submitLead Server Action, FormState, leadSchemaCallback (formType=звонок), channel fanout
  - phase: 03-lead-capture-engine
    provides: FormSuccess / FormError display components (plan 03-03, prop-driven, reused not duplicated)
provides:
  - CallbackForm — compact name+phone form wired to submitLead with formType=звонок (LEAD-02)
  - CallbackModal — native <dialog> showModal/close, focus-trap, Escape/overlay close
  - FloatingCallButton — sticky navy trigger present on every page via layout (LEAD-02, D-02)
  - ModalRoot — 'use client' wrapper holding open state; mounted in RSC layout
affects: [04-trust-content, 05-design-polish, 06-seo-deployment]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Native <dialog> showModal() — browser-built focus-trap + scroll-lock + aria-modal (no JS focus library)"
    - "Overlay-close via e.target === dialogRef.current (click on backdrop, not on card)"
    - "ModalRoot 'use client' boundary mounted in RSC app/layout.tsx — global UI without making layout client"
    - "Open animation via @keyframes in globals.css (server CSS), disabled under prefers-reduced-motion"
    - "FormSuccess/FormError reused from 03-03 with callback-specific heading/body props — no duplication"

key-files:
  created:
    - components/forms/CallbackForm.tsx
    - components/modal/CallbackModal.tsx
    - components/modal/FloatingCallButton.tsx
    - components/modal/ModalRoot.tsx
  modified:
    - app/layout.tsx
    - app/globals.css

key-decisions:
  - "Native <dialog> over a custom modal — showModal() provides focus-trap, scroll-lock and Escape for free (a11y, less code)"
  - "FloatingCallButton is navy #0F2A47, not orange — orange reserved for primary CTA (UI-SPEC §FloatingCallButton)"
  - "Design polish carved into new Phase 5; current modal/button are functional UI-SPEC baseline, not final visual"
  - "Live end-to-end channel delivery (Task 4 step 7) verified at deploy (Phase 6) when real creds exist — not in dev"

patterns-established:
  - "Pattern: native <dialog> modal — isOpen effect → showModal/close; overlay-close via target equality; onClose on <dialog> for Escape"
  - "Pattern: global client UI in RSC layout via a thin 'use client' ModalRoot wrapper"

requirements-completed: [LEAD-02]

# Metrics
duration: ~20min (tasks 1-3 by first executor; task 4 human-verify resolved in continuation after .next cache fix)
completed: 2026-06-12
---

# Phase 3 Plan 04: Callback Modal Summary

**Floating «Заказать звонок» button on every page opens an accessible native-`<dialog>` modal with a compact name+phone form that submits through the same `submitLead` engine (formType=звонок) — closes LEAD-02. Visually/behaviorally verified by user.**

## Performance

- **Duration:** ~20 min (tasks 1–3 by first executor; task 4 human-verify resolved in continuation)
- **Completed:** 2026-06-12
- **Tasks:** 4 (3 auto + 1 human-verify checkpoint)
- **Files created:** 4 · **modified:** 2

## Accomplishments

- CallbackForm: compact name+phone form on `useActionState(submitLead, …)`, hidden `formType="звонок"` discriminator, honeypot (`name="website"`), 152-FZ consent linking `/privacy`, free-text phone (no mask, D-08) — closes LEAD-02
- CallbackModal: native `<dialog>` — `showModal()` for built-in focus-trap + scroll-lock, Escape and overlay-click close, focus moved to name field on open, X close button (44×44, aria-label)
- FloatingCallButton: sticky `fixed` navy (#0F2A47) circle bottom-right, phone icon, hover/active states via inline-hex (Tailwind v4 caveat), focus ring orange, safe-area inset — present on **every page**
- ModalRoot: thin `'use client'` wrapper holding `open` state; mounted in `app/layout.tsx` after `<Footer />` — layout stays RSC (LEAD-02, D-02)
- Reduced-motion: open `@keyframes` in globals.css disabled under `prefers-reduced-motion`
- FormSuccess/FormError reused from 03-03 (prop-driven) — success shows «Перезвоним в ближайшее время / Свяжемся в течение рабочего дня», modal does not auto-close (D-03)

## Task Commits

Each task committed atomically:

1. **Task 1: CallbackForm** — `f6be5a6` (feat)
2. **Task 2: CallbackModal + FloatingCallButton + keyframes** — `e0dc49d` (feat)
3. **Task 3: ModalRoot + mount in layout** — `90dcacf` (feat)
4. **Task 4: Visual/behavioral verification checkpoint** — approved by user (no code commit — verification only)

## Files Created/Modified

- `components/forms/CallbackForm.tsx` (271) — 'use client', useActionState(submitLead), name+phone only (no comment/equipment/months), honeypot + hidden formType="звонок" + sourcePage, inline validation, consent, FormSuccess/FormError reuse
- `components/modal/CallbackModal.tsx` (150) — native `<dialog>`, isOpen effect → showModal/close, overlay-close, focus-to-name, X button, renders `<CallbackForm />`
- `components/modal/FloatingCallButton.tsx` (93) — sticky navy trigger, phone icon, hover/active/focus, safe-area
- `components/modal/ModalRoot.tsx` (23) — 'use client' open-state wrapper composing button + modal
- `app/layout.tsx` — added `<ModalRoot />` after `<Footer />` (stays RSC, no 'use client')
- `app/globals.css` — modal `@keyframes`, `dialog::backdrop` (navy 60% + blur), `prefers-reduced-motion` fallback

## Decisions Made

**Native `<dialog>` over custom modal:** `showModal()` gives focus-trap, background scroll-lock, and Escape handling natively — fewer lines, better a11y than a hand-rolled trap.

**Floating button is navy, not orange:** orange is reserved for the primary CTA per UI-SPEC; a second always-on orange element would dilute the primary action.

**Design polish split into a dedicated phase:** during the Task 4 checkpoint the user noted the current look is a functional skeleton. Confirmed: the modal/button implement the UI-SPEC baseline correctly; broader visual elevation is now a dedicated **Phase 5: Design Polish** (DESIGN-01), to run after Phase 4 content lands and before deploy (SEO & Deployment renumbered to Phase 6).

## Deviations from Plan

None affecting code. Tasks 1–3 implemented as planned; tsc + build green at each.

## Issues Encountered

**`.next` cache corruption during checkpoint (environment, not code):** the user first hit a runtime error `Cannot find module './548.js'` (from `.next/server/webpack-runtime.js`, required by the built-in `_not-found` page). Root cause: a production `npm run build` was run **concurrently with the live `npm run dev`** — both write the same `.next` directory and the build overwrote webpack chunks the dev server still referenced. **Not a modal-code bug** (tsc + build pass standalone). Fixed by stopping the dev server, freeing port 3000, deleting `.next`, and restarting dev fresh; home/catalog/privacy all returned 200 and the floating button + modal rendered correctly. **Lesson:** never run `npm run build` while `npm run dev` is live on the same `.next` — the final phase build gate runs only after dev is stopped.

## User Setup Required

None for this plan. Real channel delivery requires `.env.local` credentials (documented in 03-01/03-02) configured at deploy time.

## Known Stubs / Deferred Verification

**Live end-to-end channel delivery NOT performed in dev (Task 4 step 7 deferred).** The checkpoint verified the button, modal behavior (open/Escape/overlay/focus-trap), validation, and dev-sink success path. It did **not** verify a real lead landing in a live channel (email/Sheets/Telegram), because no credentials are configured in dev — all channels graceful-skip to dev-sink. The delivery chain itself is covered by **37 unit tests** (03-02: adapters + orchestrator + submitLead) and the dev-sink confirms the form → action → orchestrator path. **Live-channel end-to-end verification belongs to deploy (Phase 6)**, when real creds exist. Flagged for phase verification: ROADMAP Phase 3 criterion 1 ("данные уходят в Sheets/email/Telegram") is satisfied at the code/architecture + unit-test level; the live-wire confirmation is a deploy-time check.

## Next Phase Readiness

- LEAD-02 closed: callback path live on every page through the same engine as LEAD-01
- Phase 4 (Trust & Content) can fill the homepage trust column and content blocks; floating button coexists with page content (navy, z-40 below header z-50)
- Phase 5 (Design Polish) owns the visual elevation pass over forms, modal, and the whole site
- Phase 6 (deploy) owns real-credential config + live end-to-end delivery verification

## Self-Check: PASSED

- `f6be5a6`, `e0dc49d`, `90dcacf` confirmed via `git log --oneline`
- All 4 created files exist (271/150/93/23 lines); `<ModalRoot />` mounted in app/layout.tsx (line 43)
- Markers verified: `showModal()` (CallbackModal), `formType value="звонок"` (CallbackForm), `prefers-reduced-motion` + `dialog::backdrop` (globals.css)
- Working tree clean (no uncommitted modal code)

---
*Phase: 03-lead-capture-engine*
*Completed: 2026-06-12*
