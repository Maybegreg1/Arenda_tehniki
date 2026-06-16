import { Phone, Mail } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164, CONTACT_EMAIL } from '@/lib/leads/constants';
import { CoverageMap, type GeoArc } from '@/components/ui/map';
import { STEEL } from './steel-theme';

/**
 * География + контакты (INFO-02 + INFO-03) — стилистика «СибКран»:
 * точечная карта региона с анимированными дугами слева, список регионов справа.
 * id="contacts" сохранён — цель навигации /#contacts.
 */

const REGIONS = [
  { name: 'Западная Сибирь', tag: 'база · хаб' },
  { name: 'Тюменская область', tag: 'выезд' },
  { name: 'ЯНАО · ХМАО', tag: 'север' },
  { name: 'Республика Якутия', tag: 'удалённо' },
  { name: 'Казахстан', tag: 'СНГ' },
] as const;

// Дуги: из хаба (Тюмень) в ключевые точки охвата — север, восток, юг.
const HUB: GeoArc['start'] = { lat: 57.15, lng: 65.53, label: 'Тюмень' };
const GEO_ARCS: GeoArc[] = [
  { start: HUB, end: { lat: 66.53, lng: 66.6, label: 'Салехард' } },
  { start: HUB, end: { lat: 62.03, lng: 129.73, label: 'Якутск' } },
  { start: HUB, end: { lat: 51.17, lng: 71.43, label: 'Астана', pos: 'bottom' } },
];

export function GeographyDark() {
  return (
    <section id="contacts" className="scroll-anchor py-24" style={{ background: STEEL.BG }} aria-label="География и контакты">
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="mb-11 max-w-[720px]">
          <span className="eyebrow">География</span>
          <h2
            className="mt-3.5 max-w-[18ch] text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em]"
            style={{ color: STEEL.FG }}
          >
            Работаем по Сибири и СНГ
          </h2>
          <p className="mt-4 text-[1.05rem] text-pretty" style={{ color: STEEL.MUTED }}>
            Понимаем северную и удалённую логистику — доставляем технику туда, где сложно работать
            другим.
          </p>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Точечная карта с анимированными дугами */}
          <CoverageMap arcs={GEO_ARCS} />

          {/* Список регионов + контакты */}
          <div>
            <ul className="flex flex-col gap-3.5">
              {REGIONS.map((r) => (
                <li
                  key={r.name}
                  className="flex items-center gap-3.5 px-[18px] py-3.5"
                  style={{ background: STEEL.CARD, border: `1px solid ${STEEL.BORDER}`, borderRadius: '12px' }}
                >
                  <span
                    className="shrink-0"
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: STEEL.AMBER,
                      boxShadow: '0 0 0 4px rgba(245,166,35,.15)',
                    }}
                  />
                  <b className="text-[1rem] font-bold" style={{ color: STEEL.FG }}>
                    {r.name}
                  </b>
                  <span
                    className="ml-auto text-[0.84rem]"
                    style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
                  >
                    {r.tag}
                  </span>
                </li>
              ))}
            </ul>

            {/* Контакты (INFO-03) */}
            <div className="mt-6 flex flex-col gap-3 pt-6" style={{ borderTop: `1px solid ${STEEL.BORDER}` }}>
              <a href={`tel:${CONTACT_PHONE_E164}`} className="inline-flex items-center gap-3 text-[1.5rem] font-extrabold tracking-[0.01em]" style={{ color: STEEL.FG }}>
                <Phone className="h-6 w-6" style={{ color: STEEL.AMBER }} />
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-3 text-[1rem]" style={{ color: STEEL.MUTED }}>
                <Mail className="h-5 w-5" style={{ color: STEEL.AMBER }} />
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
