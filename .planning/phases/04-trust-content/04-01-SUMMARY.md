---
phase: 04-trust-content
plan: "01"
subsystem: contacts-constants
tags: [constants, contacts, phone, email, single-source-of-truth]
dependency_graph:
  requires: []
  provides: [CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164]
  affects: [lib/leads/constants.ts]
tech_stack:
  added: []
  patterns: [single-source-of-truth constants, backward-compatible re-exports]
key_files:
  created: []
  modified:
    - lib/leads/constants.ts
decisions:
  - "CONTACT_EMAIL set to info@example.com placeholder with explicit TODO per D-27 (non-functional until customer provides real address)"
  - "CONTACT_PHONE_DISPLAY / CONTACT_PHONE_E164 added as neutral canonical names per D-25"
  - "FALLBACK_PHONE_DISPLAY / FALLBACK_PHONE_E164 kept as @deprecated re-exports for backward compatibility — FormError and CatalogEmptyState consumers unchanged"
metrics:
  duration: "1m 8s"
  completed: "2026-06-12"
  tasks: 1
  files: 1
---

# Phase 4 Plan 1: Contact Constants Foundation Summary

**One-liner:** Single-source-of-truth contact constants expanded — CONTACT_EMAIL placeholder + generalized phone names with backward-compatible re-exports.

## What Was Built

Extended `lib/leads/constants.ts` to serve as the single source of truth for all contact data used across Wave 2 (Footer, #contacts section):

- `CONTACT_PHONE_DISPLAY` / `CONTACT_PHONE_E164` — neutral canonical phone constant names (D-25), pointing to the same real number `+7 993 290-16-11` / `+79932901611`
- `FALLBACK_PHONE_DISPLAY` / `FALLBACK_PHONE_E164` — kept as `@deprecated` re-exports of the canonical constants; existing consumers (FormError, CatalogEmptyState) remain unbroken
- `CONTACT_EMAIL = 'info@example.com'` — obvious non-functional placeholder with explicit TODO comment (D-27); clearly not the lead-intake email (D-14)

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add CONTACT_EMAIL placeholder and generalize phone constants | 65b3af1 | lib/leads/constants.ts |

## Verification

- `npx tsc --noEmit` — clean (no output = no errors)
- All 6 acceptance criteria verified via node script: CONTACT_EMAIL, FALLBACK_PHONE_DISPLAY value, FALLBACK_PHONE_E164 value, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164, TODO comment

## Deviations from Plan

None — plan executed exactly as written.

## Threat Flags

None. This plan edits only a static constants module with no user input, no network boundaries, and no auth paths. T-04-01 (CONTACT_EMAIL placeholder) mitigated per plan: obvious non-functional placeholder with TODO.

## Known Stubs

| Stub | File | Line | Reason |
|------|------|------|--------|
| CONTACT_EMAIL = 'info@example.com' | lib/leads/constants.ts | 32 | Customer has not yet provided display email (D-27); intentional placeholder — will be replaced when customer provides real address before Phase 5 |

## Self-Check: PASSED

- [x] `lib/leads/constants.ts` exists and exports all required constants
- [x] Commit `65b3af1` exists in git log
- [x] No unintended deletions
- [x] TypeScript clean
