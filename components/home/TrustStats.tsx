import { STEEL } from './steel-theme';

/**
 * Блок доверия — 4 факта в виде «табло» (TRUST-01, D-22: ровно 4 факта, без «оператора»).
 * Опыт · собственный парк · замена при поломке · без залога.
 */

const TRUST = [
  {
    num: '30+',
    title: 'лет на рынке',
    text: 'Работаем с тяжёлой техникой более тридцати лет. Знаем условия Севера и сроки нефтегазовых объектов.',
  },
  {
    num: '100%',
    title: 'собственный парк',
    text: 'Вся техника принадлежит нам. Без посредников и субподрядного «чужого железа» — отвечаем за каждую машину.',
  },
  {
    num: '0',
    title: 'простоя на объекте',
    text: 'Если машина выходит из строя — предоставляем замену. Ваши работы не останавливаются ни на день.',
  },
  {
    num: '0 ₽',
    title: 'залог',
    text: 'Работаем по предоплате без обеспечительного депозита. Прозрачные условия с первого договора.',
  },
] as const;

export function TrustStats() {
  return (
    <section
      id="about"
      style={{ background: STEEL.BG, borderBottom: `1px solid ${STEEL.BORDER}` }}
      className="py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="max-w-3xl">
          <span
            className="font-display text-sm font-semibold uppercase tracking-[0.18em]"
            style={{ color: STEEL.AMBER }}
          >
            Почему нам доверяют
          </span>
          <h2
            className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-tight text-balance sm:text-4xl"
            style={{ color: STEEL.FG }}
          >
            Четыре причины, по которым подрядчики возвращаются
          </h2>
        </div>

        <div
          className="mt-12 grid gap-px overflow-hidden sm:grid-cols-2 lg:grid-cols-4"
          style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.BORDER }}
        >
          {TRUST.map((item) => (
            <div key={item.title} className="flex flex-col p-7 bg-[#1E2128] transition-colors duration-200 hover:bg-[#2A2E36]">
              <span
                className="font-display text-5xl font-bold tracking-tight tnum"
                style={{ color: STEEL.AMBER }}
              >
                {item.num}
              </span>
              <h3
                className="font-display mt-3 text-lg font-semibold uppercase tracking-wide"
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
    </section>
  );
}
