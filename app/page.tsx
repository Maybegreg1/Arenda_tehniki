import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { ButtonSecondary } from '@/components/ui/ButtonSecondary';
import { LeadForm } from '@/components/forms/LeadForm';
import { Advantages } from '@/components/sections/Advantages';
import { RentalConditions } from '@/components/sections/RentalConditions';
import { RequestReassurance } from '@/components/sections/RequestReassurance';
import { GeographyContacts } from '@/components/sections/GeographyContacts';

/**
 * Главная страница (Home).
 *
 * Порядок секций по D-21 (Phase 4):
 *   Hero → Преимущества (TRUST-01) → Условия аренды (INFO-01) → #request (форма + реассюранс) → #contacts
 *
 * Hero: Phase 1 shell с CTAs (сохранён без изменений).
 * Секция #request: форма заявки + правая колонка RequestReassurance (Phase 4, D-21).
 * Секция #contacts: GeographyContacts — география + контакты ниже формы (INFO-02/03, D-21).
 */

export default function Home() {
  return (
    <>
      {/* ── Hero (сохранён без изменений) ── */}
      <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-16 md:py-24">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F26522]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F26522]" aria-hidden="true" />
          Аренда спецтехники · работа по СНГ
        </span>
        <h1 className="font-display text-[clamp(36px,7vw,68px)] font-bold leading-[1.02] text-[#0F2A47] mt-4 max-w-[16ch] text-balance">
          Тяжёлая строительная техника в аренду
        </h1>
        <p className="mt-5 text-[17px] leading-[1.6] text-[#1C2B3A] max-w-[60ch]">
          Гусеничные краны, буровые установки и спецтехника для промышленного и
          инфраструктурного строительства по Западной Сибири, Казахстану и Якутии.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonPrimary href="/#request">Получить расчёт стоимости</ButtonPrimary>
          <ButtonSecondary href="/catalog">Смотреть каталог</ButtonSecondary>
        </div>
      </main>

      {/* ── Преимущества (TRUST-01) — D-21 ── */}
      <Advantages />

      {/* ── Условия аренды (INFO-01) — D-21 ── */}
      <RentalConditions />

      {/* ── #request: секция с полной формой заявки (LEAD-01, D-01) ── */}
      <section
        id="request"
        className="scroll-anchor"
        aria-label="Форма заявки"
        style={{ backgroundColor: '#0F2A47' }}
      >
        <div
          className="w-full max-w-[1200px] mx-auto px-4 md:px-8"
          style={{ paddingTop: '48px', paddingBottom: '48px' }}
        >
          {/* Заголовок секции */}
          <h2
            style={{
              fontSize: '24px',
              fontWeight: 700,
              lineHeight: '1.25',
              color: '#FFFFFF',
              marginBottom: '4px',
            }}
          >
            Оставить заявку
          </h2>
          <p
            style={{
              fontSize: '16px',
              fontWeight: 400,
              lineHeight: '1.6',
              color: 'rgba(255, 255, 255, 0.75)',
              marginBottom: '32px',
            }}
          >
            Опишите задачу — перезвоним в течение рабочего дня
          </p>

          {/* Desktop: 2 колонки (55% форма / 45% доверие); mobile: 1 колонка */}
          <div
            className="flex flex-col lg:flex-row"
            style={{ gap: '48px', alignItems: 'flex-start' }}
          >
            {/* Карточка формы (55%) */}
            <div
              className="w-full lg:w-[55%]"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '32px',
              }}
            >
              <LeadForm />
            </div>

            {/* Правая колонка: компактный реассюранс (45%) — D-21 */}
            <div className="hidden lg:block lg:w-[45%]">
              <RequestReassurance />
            </div>
          </div>
        </div>
      </section>

      {/* ── #contacts: Географий и контакты (INFO-02, INFO-03) — D-21: НИЖЕ формы ── */}
      <GeographyContacts />
    </>
  );
}
