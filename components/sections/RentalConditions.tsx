import { CalendarDays, CreditCard, Truck } from 'lucide-react';

/**
 * RentalConditions — блок условий аренды (INFO-01, D-23).
 * Server Component. Без «use client».
 *
 * Описывает услугу в нейтральном регистре — без акцента на экипаже (решение Фазы 2/D-23).
 * Чередует фон: Advantages выше на #F4F6F9, этот блок — navy #0F2A47 (тёмный).
 *
 * Правило оранжевого (#F26522): зарезервирован только для CTA-кнопок.
 */

const CONDITIONS = [
  {
    icon: CalendarDays,
    heading: 'Минимальный срок — 1 месяц',
    body: 'Работаем на долгосрочных объектах. Минимальный срок аренды — один месяц: это позволяет правильно спланировать подачу техники под ваш график работ.',
  },
  {
    icon: CreditCard,
    heading: 'Предоплата, без залога',
    body: 'Залоговый депозит не требуется. Оплата производится авансом по договору — сумма фиксирована и не меняется в процессе аренды.',
  },
  {
    icon: Truck,
    heading: 'Доставка — наёмным транспортом',
    body: 'Перевозка техники организуется наёмным транспортом и оплачивается отдельно. Стоимость и сроки доставки обсуждаются индивидуально под ваш регион.',
  },
] as const;

export function RentalConditions() {
  return (
    <section
      aria-label="Условия аренды"
      style={{ backgroundColor: '#0F2A47' }}
    >
      <div
        className="w-full max-w-[1200px] mx-auto px-4 md:px-8"
        style={{ paddingTop: '64px', paddingBottom: '64px' }}
      >
        {/* Заголовок секции */}
        <h2
          style={{
            fontSize: '24px',
            fontWeight: 700,
            lineHeight: '1.25',
            color: '#FFFFFF',
            marginBottom: '40px',
          }}
        >
          Условия аренды
        </h2>

        {/* Карточки условий: 1 колонка мобильный, 3 на десктопе */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {CONDITIONS.map(({ icon: Icon, heading, body }) => (
            <div
              key={heading}
              style={{
                backgroundColor: '#1A3A5C',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '6px',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {/* Иконка — белая на тёмном фоне */}
              <Icon
                size={28}
                strokeWidth={1.5}
                color="#FFFFFF"
                aria-hidden="true"
              />

              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  lineHeight: '1.3',
                  color: '#FFFFFF',
                }}
              >
                {heading}
              </h3>

              <p
                style={{
                  fontSize: '15px',
                  lineHeight: '1.6',
                  color: 'rgba(255, 255, 255, 0.8)',
                  margin: 0,
                }}
              >
                {body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
