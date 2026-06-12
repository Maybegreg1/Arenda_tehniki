import { MapPin, Phone, Mail } from 'lucide-react';
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CONTACT_EMAIL,
} from '@/lib/leads/constants';
import { STEEL } from './steel-theme';

/**
 * География и контакты (INFO-02 + INFO-03).
 * id="contacts" + scroll-anchor — цель навигации /#contacts (offset 96px).
 * Телефон и email — из единого источника lib/leads/constants.ts.
 */

const REGIONS = ['Западная Сибирь', 'Казахстан', 'Якутия'] as const;

const BASES = [
  { city: 'Омск', region: 'Западная Сибирь' },
  { city: 'Бестях', region: 'Якутия' },
  { city: 'Семипалатинск', region: 'Казахстан' },
] as const;

export function GeographyDark() {
  return (
    <section
      id="contacts"
      className="scroll-anchor py-20"
      style={{ background: STEEL.STEEL, borderBottom: `1px solid ${STEEL.BORDER}` }}
      aria-label="География и контакты"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          {/* Левая колонка — текст + регионы + контакты */}
          <div>
            <span
              className="font-display text-sm font-semibold uppercase tracking-[0.18em]"
              style={{ color: STEEL.AMBER }}
            >
              География работы
            </span>
            <h2
              className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-tight text-balance sm:text-4xl"
              style={{ color: STEEL.FG }}
            >
              Базы техники рядом с вашим объектом
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed" style={{ color: STEEL.MUTED }}>
              Обслуживаем регионы Западной Сибири, Казахстана и Якутии. Собственные базы сокращают
              сроки подачи техники на объект.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {REGIONS.map((r) => (
                <span
                  key={r}
                  className="font-display px-4 py-2 text-sm font-semibold uppercase tracking-wide"
                  style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.CARD, color: STEEL.FG }}
                >
                  {r}
                </span>
              ))}
            </div>

            {/* Контакты (INFO-03) */}
            <div
              className="mt-8 flex flex-col gap-3 pt-6"
              style={{ borderTop: `1px solid ${STEEL.BORDER}` }}
            >
              <a
                href={`tel:${CONTACT_PHONE_E164}`}
                className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-wide transition-colors"
                style={{ color: STEEL.FG }}
              >
                <Phone className="h-6 w-6" style={{ color: STEEL.AMBER }} />
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-3 text-base transition-colors"
                style={{ color: STEEL.MUTED }}
              >
                <Mail className="h-5 w-5" style={{ color: STEEL.AMBER }} />
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          {/* Правая колонка — список баз */}
          <div
            className="grid gap-px overflow-hidden"
            style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.BORDER }}
          >
            {BASES.map((base, i) => (
              <div
                key={base.city}
                className="flex items-center gap-5 p-6"
                style={{ background: STEEL.CARD }}
              >
                <span
                  className="font-display text-2xl font-bold tnum"
                  style={{ color: STEEL.AMBER }}
                >
                  0{i + 1}
                </span>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center"
                  style={{ background: STEEL.SECONDARY, color: STEEL.AMBER }}
                >
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    className="font-display text-xl font-semibold uppercase tracking-wide"
                    style={{ color: STEEL.FG }}
                  >
                    {base.city}
                  </h3>
                  <p className="text-sm" style={{ color: STEEL.MUTED }}>
                    {base.region}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
