import { STEEL } from './steel-theme';

/**
 * «Как мы работаем» — 4 шага до техники на объекте (стилистика «СибКран»).
 */

const STEPS = [
  { n: '01', title: 'Заявка', text: 'Оставляете заявку на сайте или звоните. Уточняем задачу, объём и сроки.' },
  { n: '02', title: 'Расчёт', text: 'Подбираем технику и считаем стоимость аренды в течение рабочего дня.' },
  { n: '03', title: 'Договор', text: 'Заключаем договор и согласуем понятные условия предоплаты — без залога.' },
  { n: '04', title: 'Доставка', text: 'Доставляем технику на площадку. При поломке привозим замену.' },
] as const;

export function TermsDark() {
  return (
    <section
      id="usloviya"
      className="scroll-anchor py-24"
      style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}`, borderBottom: `1px solid ${STEEL.BORDER}` }}
    >
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="mb-11 max-w-[720px]">
          <span className="eyebrow">Как мы работаем</span>
          <h2
            className="mt-3.5 max-w-[18ch] text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em]"
            style={{ color: STEEL.FG }}
          >
            Четыре шага до техники на объекте
          </h2>
        </div>

        <div className="grid gap-x-0 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="lg:px-7">
              <div
                className="mb-5 grid place-items-center text-[1.5rem] font-semibold"
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '13px',
                  background: STEEL.BG,
                  border: `1px solid ${STEEL.BORDER}`,
                  color: STEEL.AMBER,
                  fontFamily: 'var(--font-plex-mono), monospace',
                }}
              >
                {s.n}
              </div>
              <h3 className="text-[1.12rem] font-extrabold tracking-[-0.01em]" style={{ color: STEEL.FG }}>
                {s.title}
              </h3>
              <p className="mt-2.5 text-[0.93rem] text-pretty" style={{ color: STEEL.MUTED }}>
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
