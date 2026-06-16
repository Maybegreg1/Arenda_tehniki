import { Check } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { LeadForm } from '@/components/forms/LeadForm';
import { STEEL } from './steel-theme';

/**
 * Финальная секция-заявка (LEAD-01) — конверсионный центр (стилистика «СибКран»).
 *
 * id="request" — цель CTA из хедера и Hero. Слева — оффер + чек-лист + телефон.
 * Справа — карточка с НАШЕЙ рабочей формой <LeadForm/> (submitLead, zod, honeypot,
 * поля калькулятора, согласие 152-ФЗ) — бэкенд не тронут.
 */

const BENEFITS = [
  'Собственный парк · 30+ лет опыта',
  'Без залога · замена при поломке',
  'Ответ в течение рабочего дня',
] as const;

export function LeadSectionDark() {
  return (
    <section
      id="request"
      className="scroll-anchor py-24"
      style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}` }}
      aria-label="Форма заявки"
    >
      <div className="mx-auto grid max-w-[1400px] items-start gap-14 px-4 md:px-6 lg:grid-cols-2">
        {/* Левая колонка — оффер */}
        <div>
          <span className="eyebrow">Оставить заявку</span>
          <h2
            className="mt-3.5 text-[clamp(1.7rem,3.2vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-balance"
            style={{ color: STEEL.FG }}
          >
            Посчитаем аренду техники под вашу задачу
          </h2>
          <p className="mt-[18px] max-w-[46ch] text-[1.05rem] text-pretty" style={{ color: STEEL.MUTED }}>
            Оставьте контакты — подберём машину, рассчитаем стоимость и ответим в течение рабочего
            дня.
          </p>

          <ul className="mt-[30px] flex flex-col gap-3.5">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-3 text-[1rem]" style={{ color: STEEL.FG }}>
                <span
                  className="grid shrink-0 place-items-center"
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '8px',
                    background: STEEL.SECONDARY,
                    border: `1px solid ${STEEL.BORDER}`,
                    color: STEEL.AMBER,
                  }}
                >
                  <Check size={15} strokeWidth={2.4} />
                </span>
                {b}
              </li>
            ))}
          </ul>

          <a href={`tel:${CONTACT_PHONE_E164}`} className="mt-[30px] flex flex-col leading-[1.2]">
            <span className="text-[1.5rem] font-extrabold tracking-[0.01em]" style={{ color: STEEL.FG }}>
              {CONTACT_PHONE_DISPLAY}
            </span>
            <span
              className="mt-0.5 text-[0.7rem] tracking-[0.04em]"
              style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
            >
              звонок · whatsapp
            </span>
          </a>
        </div>

        {/* Правая колонка — карточка с нашей рабочей формой */}
        <div
          className="relative p-7 sm:p-8 lg:p-[30px]"
          style={{
            background: 'linear-gradient(180deg,#22252d,#1c1f26)',
            border: `1px solid ${STEEL.BORDER}`,
            borderRadius: '18px',
            boxShadow: '0 1px 0 rgba(255,255,255,.03) inset, 0 20px 50px -25px rgba(0,0,0,.7)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: '30px',
              right: '30px',
              height: '1px',
              background: 'linear-gradient(90deg,transparent,rgba(245,166,35,.5),transparent)',
            }}
          />
          <h3 className="text-[1.3rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
            Заявка на технику
          </h3>
          <p className="mt-1.5 mb-6 text-[0.9rem]" style={{ color: STEEL.MUTED }}>
            Заполните форму — свяжемся с вами в течение рабочего дня.
          </p>
          <LeadForm />
        </div>
      </div>
    </section>
  );
}
