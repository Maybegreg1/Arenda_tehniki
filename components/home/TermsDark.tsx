import { CalendarClock, Wallet, Truck } from 'lucide-react';
import { STEEL } from './steel-theme';

/**
 * Условия аренды (INFO-01): срок от 1 месяца · предоплата без залога · доставка отдельно.
 */

const TERMS = [
  {
    icon: CalendarClock,
    title: 'Срок аренды — от 1 месяца',
    text: 'Минимальный период аренды — один месяц. Оптимально для этапов крупных объектов и вахтовых работ.',
  },
  {
    icon: Wallet,
    title: 'Предоплата, без залога',
    text: 'Работаем по предоплате без обеспечительного депозита. Условия фиксируются в договоре заранее.',
  },
  {
    icon: Truck,
    title: 'Доставка — отдельно',
    text: 'Доставку техники на объект организуем отдельно силами привлечённого транспорта. Рассчитаем заранее.',
  },
] as const;

export function TermsDark() {
  return (
    <section
      id="terms"
      style={{ background: STEEL.BG, borderBottom: `1px solid ${STEEL.BORDER}` }}
      className="py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <span
              className="font-display text-sm font-semibold uppercase tracking-[0.18em]"
              style={{ color: STEEL.AMBER }}
            >
              Условия аренды
            </span>
            <h2
              className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-tight text-balance sm:text-4xl"
              style={{ color: STEEL.FG }}
            >
              Прозрачно и без скрытых платежей
            </h2>
            <p className="mt-5 text-base leading-relaxed" style={{ color: STEEL.MUTED }}>
              Понятные правила с первого договора. Точные ставки и условия по вашей технике сообщим
              после короткого разговора.
            </p>
          </div>

          <div
            className="grid gap-px overflow-hidden sm:grid-cols-3 lg:col-span-8"
            style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.BORDER }}
          >
            {TERMS.map((item) => (
              <div key={item.title} className="flex flex-col p-7" style={{ background: STEEL.CARD }}>
                <span
                  className="flex h-12 w-12 items-center justify-center"
                  style={{ background: STEEL.SECONDARY, color: STEEL.AMBER }}
                >
                  <item.icon className="h-6 w-6" />
                </span>
                <h3
                  className="font-display mt-5 text-lg font-semibold uppercase leading-tight tracking-wide"
                  style={{ color: STEEL.FG }}
                >
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: STEEL.MUTED }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
