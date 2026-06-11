---
phase: "03"
slug: lead-capture-engine
status: verified
threats_open: 0
asvs_level: 1
created: 2026-06-12
---

# Phase 03 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Verified by gsd-security-auditor 2026-06-12 — 14/14 threats closed (12 mitigate, 2 accept).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| client form → `submitLead` Server Action | Both lead form and callback modal POST FormData (incl. honeypot) to one server action | Name + phone (PII), free comment, formType discriminator |
| `submitLead` → `orchestrateLead` → channel adapters | Validated payload fanned out to email/Telegram/Sheets | Name + phone (PII) leaving the server to third-party processors |
| server adapters → external APIs | nodemailer SMTP, `api.telegram.org`, Google Sheets API | PII + channel secrets (server-only env) |
| every page → floating callback button | Lead trigger present globally via `app/layout.tsx` | — (UI surface) |
| URL query → `CalculatorBanner` | `equipment`/`months` read from `URLSearchParams` on the client | Untrusted query params validated against trusted `EQUIPMENT` dataset |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-03-01 | Information Disclosure | `.env.local` real secrets | mitigate | `.gitignore` `.env*` + `!.env.local.example` exception; `.env.local` untracked; example holds empty placeholders | closed |
| T-03-02 | Tampering | HTML injection via name/comment | mitigate | `escapeHtml` (`lib/leads/format.ts:15-21`) wraps every user field in `formatLeadMessage`/`formatLeadHtml` | closed |
| T-03-03 | Tampering | invalid/malicious phone input | mitigate | `normalizePhone` + Zod `.refine(/^\+7\d{10}$/)` on both schemas (`lib/leads/schema.ts:34-38`) | closed |
| T-03-04 | Spoofing/DoS | submitLead spam bots | mitigate | Honeypot `website` check BEFORE parse/orchestrate (`submitLead.ts:25-27`); sr-only field in both forms. Rate-limit deferred (accepted, see log) | closed |
| T-03-05 | Information Disclosure | logging PII payload | mitigate | Orchestrator logs only `r.reason` (`orchestrator.ts:28-30`); adapter dev-sink logs a non-PII marker only (post CR-02 fix, ae136f9). Grep: zero `console.*` with `payload` in adapters | closed |
| T-03-06 | Information Disclosure | error message to visitor | mitigate | Generic text + fallback phone only; `FormError` takes no message prop, internal channel errors never surfaced | closed |
| T-03-07 | Information Disclosure | channel secrets | mitigate | All tokens from `process.env` with no `NEXT_PUBLIC_` prefix; grep confirms no `NEXT_PUBLIC_` secret anywhere (only JSDoc mentions) | closed |
| T-03-08 | Tampering | formType discriminator spoofing | mitigate | `z.literal('заявка'\|'звонок')`; unknown/absent formType fails `safeParse` → validation error | closed |
| T-03-09 | Denial of Service | giant field input | mitigate | Zod `.max()` bounds: name 100, comment 500, months ≤60 — enforced server-side before orchestration | closed |
| T-03-10 | Tampering | equipment slug from URLSearchParams | mitigate | `EQUIPMENT.find(e => e.slug === slug)`; invalid slug → banner returns `null`, no hidden fields injected | closed |
| T-03-11 | Information Disclosure | XSS via query params into DOM | mitigate | Banner renders `item.name` from trusted dataset, never raw `slug`; React default text escaping | closed |
| T-03-12 | Tampering | a11y/focus escape from modal | accept | Native `<dialog>` `showModal()` browser-enforced focus-trap; not security-critical, low risk | closed |
| T-03-13 | Information Disclosure | real legal requisites in public repo | mitigate | Company name/INN/address/contacts all bracket placeholders in `app/privacy/page.tsx`; real data entered pre-publish | closed |
| T-03-14 | Repudiation | legal correctness of consent/policy | accept | Adapted template w/ legal-review marker; final version certified by customer/lawyer (outside technical control). WR-05 cross-border claim corrected in ae136f9 | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-03-01 | T-03-12 | Modal focus-trap relies on native `<dialog>` `showModal()`; not security-critical, low risk. No custom trap needed | Plan (03-04 threat model) | 2026-06-12 |
| AR-03-02 | T-03-14 | Legal correctness of 152-FZ consent/policy text is outside technical control; certified by customer/lawyer before launch | Plan (03-05 threat model) | 2026-06-12 |
| AR-03-03 | T-03-04 | Rate-limiting deliberately deferred (low B2B traffic); honeypot + Zod are the bot defense for v1. **Revisit before Phase 6 production wiring** if traffic profile changes — honeypot is currently the only bot-submission barrier | Plan (03-02) + audit note | 2026-06-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-06-12 | 14 | 14 | 0 | gsd-security-auditor (sonnet) |

Notes: Audit ran after the code-review fix commit `ae136f9` (CR-01 silent-lead-loss + CR-02 PII-in-logs) and verified T-03-05 is closed in the current code. T-03-07 verified by grep (no `NEXT_PUBLIC_` secret leak). One forward-looking note recorded as AR-03-03 (rate-limit).

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-06-12
