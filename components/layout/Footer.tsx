/**
 * Footer — Server Component (no interactivity; never add 'use client').
 * Стилистика «СибКран»: бейдж-бренд + tagline, колонки с mono-заголовками,
 * нижняя строка с копирайтом и ссылкой на политику (152-ФЗ).
 *
 * Контакты и ссылки — из единого источника (lib/leads/constants.ts).
 * Цвета — hardcoded hex (Tailwind v4 caveat). Бренд-лого — плейсхолдер.
 */
import Link from 'next/link';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { STEEL } from '@/lib/ui/steel';

const COLS = [
  {
    title: 'Техника',
    links: [
      { href: '/catalog#crane', label: 'Гусеничные краны' },
      { href: '/catalog#drilling', label: 'Буровые установки' },
      { href: '/catalog#special', label: 'Экскаваторы · бульдозеры' },
    ],
  },
  {
    title: 'Компания',
    links: [
      { href: '/#pochemu', label: 'Почему мы' },
      { href: '/#usloviya', label: 'Условия аренды' },
      { href: '/#contacts', label: 'География' },
      { href: '/#faq', label: 'Вопросы' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer style={{ background: STEEL.BG, borderTop: `1px solid ${STEEL.BORDER}` }}>
      <div className="mx-auto w-full max-w-[1400px] px-4 py-14 md:px-6">
        <div className="flex flex-wrap items-start justify-between gap-10">
          {/* Brand */}
          <div className="max-w-[300px]">
            <Link href="/" className="flex items-center gap-3">
              <span
                className="grid h-[42px] w-[42px] place-items-center text-[1.05rem] font-semibold"
                style={{
                  background: STEEL.SECONDARY,
                  border: `1px solid ${STEEL.BORDER}`,
                  borderRadius: '10px',
                  fontFamily: 'var(--font-plex-mono), monospace',
                  letterSpacing: '-0.04em',
                  position: 'relative',
                }}
              >
                СТ
                <span
                  aria-hidden="true"
                  style={{ position: 'absolute', top: '7px', right: '7px', width: '7px', height: '7px', borderRadius: '2px', background: STEEL.AMBER }}
                />
              </span>
              <span className="leading-none">
                <span className="block text-[1.18rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
                  Спецтехника
                </span>
                <span
                  className="mt-[3px] block text-[0.66rem] uppercase tracking-[0.12em]"
                  style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
                >
                  аренда спецтехники
                </span>
              </span>
            </Link>
            <p className="mt-4 text-[0.88rem]" style={{ color: STEEL.MUTED }}>
              Аренда гусеничных кранов, буровых установок и спецтехники по Западной Сибири, Казахстану
              и Якутии.
            </p>
          </div>

          {/* Link columns */}
          <div className="flex flex-wrap gap-x-14 gap-y-8">
            {COLS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h4
                  className="mb-4 text-[0.72rem] uppercase tracking-[0.1em]"
                  style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
                >
                  {col.title}
                </h4>
                {col.links.map((l) => (
                  <Link
                    key={l.href + l.label}
                    href={l.href}
                    className="mb-[11px] block text-[0.92rem] font-medium transition-colors duration-100 hover:text-[#F5A623]"
                    style={{ color: STEEL.FG }}
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            ))}

            {/* Contacts column */}
            <div>
              <h4
                className="mb-4 text-[0.72rem] uppercase tracking-[0.1em]"
                style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
              >
                Контакты
              </h4>
              <a
                href={`tel:${CONTACT_PHONE_E164}`}
                className="mb-[11px] block text-[0.92rem] font-medium transition-colors duration-100 hover:text-[#F5A623]"
                style={{ color: STEEL.FG }}
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
              <span className="mb-[11px] block text-[0.92rem] font-medium" style={{ color: STEEL.MUTED }}>
                Пн–Сб · рабочее время
              </span>
              <Link
                href="/#request"
                className="block text-[0.92rem] font-medium transition-colors duration-100 hover:text-[#F5A623]"
                style={{ color: STEEL.AMBER }}
              >
                Оставить заявку
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="flex items-center pb-[72px] pt-6 md:pb-0 md:h-12"
        style={{ background: '#101216', borderTop: `1px solid ${STEEL.BORDER}` }}
      >
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 md:px-6">
          <span className="text-[0.8rem]" style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}>
            © 2026 Спецтехника · Аренда спецтехники
          </span>
          <Link
            href="/privacy"
            className="text-[0.8rem] underline underline-offset-2"
            style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
          >
            Политика обработки данных (152-ФЗ)
          </Link>
        </div>
      </div>
    </footer>
  );
}
