/**
 * Footer — full implementation (plan 01-03).
 *
 * Server Component (no interactivity) — there is no client directive here, and one
 * must never be added. It renders static markup: a 3-column desktop body
 * (brand+tagline, nav links, contacts+CTA) that stacks to a single column on
 * mobile, plus a darker copyright bottom bar.
 *
 * Color reservation (UI-SPEC §Color): orange #F26522 is reserved for the CTA button
 * only — every other element uses navy / muted / white. Contact links (tel:/mailto:)
 * are muted (#8899AA), NOT orange. Colors are applied via hardcoded hex (Tailwind
 * arbitrary values + inline style), never the CSS-variable arbitrary class syntax,
 * per the Tailwind v4 caveat (UI-SPEC + RESEARCH Pitfall 2).
 *
 * app/layout.tsx imports this as `{ Footer }` — that wiring is final (plan 01-01).
 */
import Link from 'next/link';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CONTACT_EMAIL,
} from '@/lib/leads/constants';
import { STEEL } from '@/lib/ui/steel';

// Footer nav — clean (D-20): no /about (deferred), Контакты → /#contacts anchor.
const FOOTER_NAV_LINKS = [
  { href: '/', label: 'Главная' },
  { href: '/catalog', label: 'Каталог техники' },
  { href: '/#contacts', label: 'Контакты' },
] as const;

export function Footer() {
  return (
    <footer style={{ background: STEEL.BG, borderTop: `1px solid ${STEEL.BORDER}` }}>
      {/* Main footer body — layout container: max 1200px, 16px / 32px side padding,
          48px desktop / 32px mobile vertical padding (UI-SPEC §Footer Structure). */}
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* Column 1 — brand + tagline */}
          <div>
            <p className="font-display text-[20px] font-bold uppercase tracking-[0.02em] mb-2" style={{ color: STEEL.FG }}>
              Спецтехника<span style={{ color: STEEL.AMBER }}> ·</span>
            </p>
            <p className="text-[14px] leading-[1.4]" style={{ color: STEEL.MUTED }}>
              Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии
            </p>
          </div>

          {/* Column 2 — navigation (repeats header nav) */}
          <nav aria-label="Навигация в подвале">
            <ul className="flex flex-col gap-3">
              {FOOTER_NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[14px] text-white/80 transition-colors duration-100 hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3 — contacts + CTA (INFO-03, D-26/D-27).
              tel: + mailto: use compile-time constants (lib/leads/constants.ts).
              Color: muted #8899AA (NOT orange — orange reserved for CTA only). */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 text-[14px]">
              <a
                href={`tel:${CONTACT_PHONE_E164}`}
                className="transition-colors duration-100 hover:text-white"
                style={{ color: STEEL.MUTED }}
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="transition-colors duration-100 hover:text-white"
                style={{ color: STEEL.MUTED }}
              >
                {CONTACT_EMAIL}
              </a>
            </div>
            <div>
              <ButtonPrimary href="/#request">Оставить заявку</ButtonPrimary>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright bottom bar — full-width strip, slightly darker than the footer body
          (#0A1F38 = --color-footer-bar token), 40px tall, with a faint top hairline
          (UI-SPEC §Footer Structure / Copywriting Contract). */}
      <div
        className="flex items-center py-3 pb-[64px] md:py-0 md:h-10 md:pb-0"
        style={{
          background: '#101216',
          borderTop: `1px solid ${STEEL.BORDER}`,
        }}
      >
        <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
          <p className="text-[14px]" style={{ color: STEEL.MUTED }}>
            © 2026 Спецтехника. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  );
}
