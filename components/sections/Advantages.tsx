import { Clock, Wrench, RefreshCcw, Banknote } from 'lucide-react';

/**
 * Advantages — блок из ровно 4 преимуществ (TRUST-01, D-22).
 * Server Component. Без «use client».
 *
 * Копирайт: рабочая версия, ждёт валидации заказчика перед Фазой 5 (D-22a).
 *
 * Правило оранжевого (#F26522): зарезервирован только для CTA-кнопок.
 * Иконки и заголовки — navy (#0F2A47) / muted (#8899AA). Никакого оранжевого.
 */

// TODO(D-22a): копирайт ниже — рабочий черновик, заказчик валидирует перед Phase 5.
const ADVANTAGES = [
  {
    icon: Clock,
    heading: 'Более 30 лет в строительстве',
    body: 'Работаем с тяжёлой техникой с 1990-х. Знаем специфику нефтегазовых и инфраструктурных объектов в Западной Сибири, Казахстане и Якутии.',
  },
  {
    icon: Wrench,
    heading: 'Вся техника в собственности',
    body: 'Парк принадлежит нам — нет посредников, нет субаренды. Подача согласована напрямую, без дополнительных согласований со сторонним арендодателем.',
  },
  {
    icon: RefreshCcw,
    heading: 'Замена при поломке',
    body: 'Простой тяжёлого крана — это срыв сроков и прямые потери. При неисправности предоставляем замену: ваш объект не останавливается.',
  },
  {
    icon: Banknote,
    heading: 'Без залога, работа по предоплате',
    body: 'Никакого залогового депозита. Чёткие условия предоплаты — вы точно знаете объём платежа до начала аренды, без скрытых комиссий.',
  },
] as const;

export function Advantages() {
  return (
    <section
      aria-label="Преимущества"
      style={{ backgroundColor: '#F4F6F9' }}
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
            color: '#0F2A47',
            marginBottom: '40px',
          }}
        >
          Почему выбирают нас
        </h2>

        {/* Сетка преимуществ: 1 колонка на мобильном, 2 на планшете, 4 на десктопе */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {ADVANTAGES.map(({ icon: Icon, heading, body }) => (
            <div
              key={heading}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {/* Иконка — navy, не orange */}
              <Icon
                size={28}
                strokeWidth={1.5}
                color="#0F2A47"
                aria-hidden="true"
              />

              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  lineHeight: '1.3',
                  color: '#0F2A47',
                }}
              >
                {heading}
              </h3>

              <p
                style={{
                  fontSize: '15px',
                  lineHeight: '1.6',
                  color: '#1C2B3A',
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
