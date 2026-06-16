import Link from 'next/link';
import { Clock, Boxes, RefreshCw, Wallet } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { HeroLeadForm } from './HeroLeadForm';
import { STEEL } from './steel-theme';

/**
 * Hero главной — направление A+C (стилистика из дизайн-хэндофа «СибКран»):
 * чистый индустриальный фон (градиент + чертёжная сетка + мягкие свечения),
 * pill, спокойный заголовок Manrope, dual-CTA, 4 чипа доверия — и компактная
 * карточка-заявка справа (наш бэкенд) прямо в первом экране.
 */

const CHIPS = [
  { icon: Clock, title: '30+ лет', sub: 'опыта работы' },
  { icon: Boxes, title: 'Собственный парк', sub: 'не посредники' },
  { icon: RefreshCw, title: 'Замена при поломке', sub: 'объект не встаёт' },
  { icon: Wallet, title: 'Без залога', sub: 'прозрачные условия' },
] as const;

export function HeroDark() {
  return (
    <section className="relative overflow-hidden pb-20 pt-12 md:pt-16" style={{ background: STEEL.BG }}>
      {/* Фон: чертёжная сетка + свечения */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="hero-blueprint absolute inset-0" />
        <div
          className="absolute"
          style={{
            width: '760px',
            height: '760px',
            top: '-280px',
            left: '-120px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(245,166,35,.10), transparent 65%)',
            filter: 'blur(8px)',
          }}
        />
        <div
          className="absolute"
          style={{
            width: '620px',
            height: '620px',
            right: '-200px',
            bottom: '-260px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(120,150,200,.07), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-12 px-4 md:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        {/* Левая колонка — оффер */}
        <div className="rise-in max-w-[620px]">
          <span
            className="mb-[26px] inline-flex items-center gap-2.5 rounded-full px-[15px] py-2 text-[0.76rem] tracking-[0.05em]"
            style={{
              background: STEEL.CARD,
              border: `1px solid ${STEEL.BORDER}`,
              color: STEEL.MUTED,
              fontFamily: 'var(--font-plex-mono), monospace',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: STEEL.AMBER,
                boxShadow: '0 0 0 4px rgba(245,166,35,.18)',
              }}
            />
            <b className="font-sans font-bold" style={{ color: STEEL.FG }}>
              30+ лет
            </b>
            <span>на рынке · собственный парк</span>
          </span>

          <h1
            className="text-[clamp(2.1rem,4.7vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.025em] text-balance"
            style={{ color: STEEL.FG }}
          >
            Тяжёлая техника в аренду — <span style={{ color: STEEL.AMBER }}>без залога</span> и простоев
          </h1>

          <p
            className="mt-[22px] max-w-[54ch] text-[clamp(1.05rem,1.6vw,1.2rem)] text-pretty"
            style={{ color: STEEL.MUTED }}
          >
            Гусеничные краны до&nbsp;250 тонн, буровые установки и спецтехника. Свой парк, свои
            механики, замена машины при поломке — ваш объект не встаёт.
          </p>

          <div className="mt-[34px] flex flex-wrap items-center gap-4">
            <Link
              href="#request"
              className="inline-flex h-12 items-center justify-center gap-2.5 px-6 text-[0.98rem] font-bold"
              style={{
                background: STEEL.AMBER,
                color: STEEL.AMBER_INK,
                borderRadius: '11px',
                boxShadow: '0 8px 24px -8px rgba(245,166,35,.5)',
              }}
            >
              Рассчитать аренду
            </Link>
            <a href={`tel:${CONTACT_PHONE_E164}`} className="flex flex-col leading-[1.2]">
              <span className="text-[1.25rem] font-extrabold tracking-[0.01em]" style={{ color: STEEL.FG }}>
                {CONTACT_PHONE_DISPLAY}
              </span>
              <span
                className="mt-0.5 text-[0.7rem] tracking-[0.04em]"
                style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
              >
                перезвоним в течение рабочего дня
              </span>
            </a>
          </div>

          {/* Чипы доверия */}
          <div className="mt-[38px] grid max-w-[520px] grid-cols-1 gap-3 sm:grid-cols-2">
            {CHIPS.map(({ icon: Icon, title, sub }) => (
              <div
                key={title}
                className="flex items-center gap-3 px-[15px] py-[13px]"
                style={{ background: STEEL.CARD, border: `1px solid ${STEEL.BORDER}`, borderRadius: '12px' }}
              >
                <span
                  className="grid shrink-0 place-items-center"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    background: STEEL.SECONDARY,
                    border: `1px solid ${STEEL.BORDER}`,
                    color: STEEL.AMBER,
                  }}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <div>
                  <b className="block text-[0.92rem] font-bold leading-[1.2]" style={{ color: STEEL.FG }}>
                    {title}
                  </b>
                  <span className="text-[0.76rem]" style={{ color: STEEL.MUTED }}>
                    {sub}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Правая колонка — карточка-заявка (наш бэкенд) */}
        <div className="w-full max-w-[520px] lg:justify-self-end">
          <HeroLeadForm />
        </div>
      </div>
    </section>
  );
}
