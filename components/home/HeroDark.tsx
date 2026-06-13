import Image from 'next/image';
import Link from 'next/link';
import { Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { STEEL } from './steel-theme';

/**
 * Hero тёмной главной (Phase 5 PoC).
 * Фон — фото техники с затемняющими градиентами + зернистость (.grain).
 * Внизу — сигнальная лента (.hivis-stripe) как разделитель к следующей секции.
 */

const MARKERS = ['Западная Сибирь', 'Казахстан', 'Якутия'] as const;

export function HeroDark() {
  return (
    <section
      className="relative isolate overflow-hidden"
      style={{ background: STEEL.BG }}
      aria-label="Аренда тяжёлой строительной техники"
    >
      {/* Фоновое изображение + затемнение */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/hero-crane.png"
          alt="Гусеничный кран на строительной площадке нефтегазового месторождения"
          fill
          priority
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${STEEL.BG} 0%, rgba(22,24,29,0.92) 45%, rgba(22,24,29,0.30) 100%)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(0deg, ${STEEL.BG} 0%, transparent 55%, rgba(22,24,29,0.6) 100%)`,
          }}
        />
        <div className="absolute inset-0 grain opacity-60" />
      </div>

      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-20 md:px-8 lg:grid-cols-12 lg:py-28">
        <div className="rise-in lg:col-span-8">
          {/* Эйибрау */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5"
            style={{ border: `1px solid ${STEEL.BORDER}`, background: 'rgba(30,33,40,0.6)' }}
          >
            <ShieldCheck className="h-4 w-4" style={{ color: STEEL.AMBER }} />
            <span
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: STEEL.MUTED }}
            >
              Собственный парк · 30+ лет
            </span>
          </div>

          {/* Заголовок */}
          <h1
            className="font-display mt-6 text-[clamp(40px,7vw,76px)] font-bold uppercase leading-[0.95] tracking-tight text-balance"
            style={{ color: STEEL.FG }}
          >
            Тяжёлая техника{' '}
            <span style={{ color: STEEL.AMBER }}>в аренду</span> там,
            <br className="hidden sm:block" /> где работают другие
          </h1>

          <p
            className="mt-6 max-w-xl text-[17px] leading-relaxed text-pretty"
            style={{ color: STEEL.MUTED }}
          >
            Гусеничные краны, буровые установки и спецтехника для нефтегаза и инфраструктурного
            строительства. Западная Сибирь, Казахстан, Якутия. Подаём замену при поломке — объект
            не встаёт.
          </p>

          {/* Маркеры регионов */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            {MARKERS.map((m) => (
              <div key={m} className="flex items-center gap-2">
                <span className="h-2 w-2" style={{ background: STEEL.AMBER }} aria-hidden="true" />
                <span className="text-sm font-medium" style={{ color: STEEL.FG }}>
                  {m}
                </span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/#request"
              className="group inline-flex items-center justify-center gap-2 px-7 py-4 font-display text-base font-semibold uppercase tracking-wide transition-opacity hover:opacity-90"
              style={{ background: STEEL.AMBER, color: STEEL.AMBER_INK }}
            >
              Рассчитать стоимость
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 font-display text-base font-semibold tracking-wide transition-colors"
              style={{
                border: `1px solid ${STEEL.BORDER}`,
                background: 'rgba(30,33,40,0.6)',
                color: STEEL.FG,
              }}
            >
              Смотреть каталог
            </Link>
          </div>

          {/* Прямой телефон */}
          <a
            href={`tel:${CONTACT_PHONE_E164}`}
            className="mt-6 inline-flex items-center gap-2 font-display text-lg font-semibold tracking-wide transition-colors"
            style={{ color: STEEL.FG }}
          >
            <Phone className="h-5 w-5" style={{ color: STEEL.AMBER }} />
            {CONTACT_PHONE_DISPLAY}
          </a>

          <p className="mt-4 text-sm" style={{ color: STEEL.MUTED }}>
            Без залога · работаем по предоплате · ответ в течение рабочего дня
          </p>
        </div>
      </div>

      {/* Сигнальная лента-разделитель */}
      <div className="hivis-stripe h-2.5 w-full" aria-hidden="true" />
    </section>
  );
}
