import { Phone, Check } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { LeadForm } from '@/components/forms/LeadForm';
import { STEEL } from './steel-theme';

/**
 * Секция заявки (LEAD-01, D-21) — конверсионный центр тёмной главной.
 *
 * id="request" + scroll-anchor — цель /#request из хедера/футера/Hero.
 * Слева — тёмная «питч»-панель (выгоды + прямой телефон).
 * Справа — белая карточка с НАШЕЙ рабочей формой <LeadForm/> (submitLead,
 * zod, honeypot, поля калькулятора, согласие 152-ФЗ) — бэкенд не тронут.
 * Сверху — сигнальная лента-разделитель.
 */

const PITCH = [
  'Ответ в течение рабочего дня',
  'Подбор под задачу и регион',
  'Замена техники при поломке',
] as const;

export function LeadSectionDark() {
  return (
    <>
      {/* Сигнальная лента-разделитель перед формой */}
      <div className="hivis-stripe h-2.5 w-full" aria-hidden="true" />

      <section
        id="request"
        className="scroll-anchor py-20"
        style={{ background: STEEL.BG }}
        aria-label="Форма заявки"
      >
        <div className="mx-auto max-w-[1200px] px-4 md:px-8">
          <div
            className="grid overflow-hidden lg:grid-cols-2"
            style={{ border: `1px solid ${STEEL.BORDER}` }}
          >
            {/* Левая «питч»-панель */}
            <div
              className="flex flex-col justify-between p-8 sm:p-10 lg:p-12"
              style={{ background: STEEL.SECONDARY }}
            >
              <div>
                <span
                  className="font-display text-sm font-semibold uppercase tracking-[0.18em]"
                  style={{ color: STEEL.AMBER }}
                >
                  Заявка на технику
                </span>
                <h2
                  className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-tight text-balance sm:text-4xl"
                  style={{ color: STEEL.FG }}
                >
                  Опишите задачу — рассчитаем стоимость
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed" style={{ color: STEEL.MUTED }}>
                  Оставьте заявку или позвоните. Подберём технику под объект, сроки и грунт, назовём
                  ставку и условия подачи.
                </p>

                <ul className="mt-8 space-y-3">
                  {PITCH.map((t) => (
                    <li key={t} className="flex items-center gap-3 text-sm" style={{ color: STEEL.FG }}>
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center"
                        style={{ background: STEEL.AMBER, color: STEEL.AMBER_INK }}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`tel:${CONTACT_PHONE_E164}`}
                className="mt-10 inline-flex items-center gap-3 pt-6 font-display text-2xl font-bold tracking-wide transition-colors"
                style={{ borderTop: `1px solid ${STEEL.BORDER}`, color: STEEL.FG }}
              >
                <Phone className="h-6 w-6" style={{ color: STEEL.AMBER }} />
                {CONTACT_PHONE_DISPLAY}
              </a>
            </div>

            {/* Правая колонка — тёмная карточка с нашей рабочей формой */}
            <div className="p-6 sm:p-8 lg:p-10" style={{ background: STEEL.CARD }}>
              <LeadForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
