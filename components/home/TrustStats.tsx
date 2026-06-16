import { Boxes, RefreshCw, Wallet, MapPin } from 'lucide-react';
import { STEEL } from './steel-theme';

/**
 * «Почему мы» — 4 фактуры-преимущества карточками (стилистика «СибКран»).
 * Имя файла/экспорт сохранены (TrustStats), чтобы не плодить переименования в page.tsx.
 */

const FEATURES = [
  {
    icon: Boxes,
    num: '01',
    title: 'Собственный парк',
    text: 'Вся техника в собственности и обслуживается нашими механиками. Никаких посредников и переплат за чужие машины.',
  },
  {
    icon: RefreshCw,
    num: '02',
    title: 'Замена при поломке',
    text: 'Если машина выходит из строя — оперативно привозим замену. Ваш объект продолжает работать, а график не срывается.',
  },
  {
    icon: Wallet,
    num: '03',
    title: 'Без залога',
    text: 'Работаем без залога за технику. Понятные условия предоплаты фиксируем в договоре — без скрытых платежей.',
  },
  {
    icon: MapPin,
    num: '04',
    title: 'Знаем северную логистику',
    text: '30+ лет работаем в Западной Сибири, Казахстане и Якутии. Доставим технику даже на удалённые объекты.',
  },
] as const;

export function TrustStats() {
  return (
    <section id="pochemu" className="scroll-anchor py-24 md:py-24" style={{ background: STEEL.BG }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="mb-11 max-w-[720px]">
          <span className="eyebrow">Почему мы</span>
          <h2
            className="mt-3.5 max-w-[18ch] text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em]"
            style={{ color: STEEL.FG }}
          >
            Аренда без сюрпризов на объекте
          </h2>
          <p className="mt-4 text-[1.05rem] text-pretty" style={{ color: STEEL.MUTED }}>
            Мы отвечаем за технику и сроки. Вот что это значит на практике для вашего проекта.
          </p>
        </div>

        <div className="grid gap-[18px] sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, num, title, text }) => (
            <div
              key={num}
              className="group rounded-2xl border border-[#383C45] p-[30px] transition-[border-color,transform] duration-200 hover:-translate-y-[3px] hover:border-[#4B505B]"
              style={{ background: STEEL.CARD }}
            >
              <span
                className="float-right text-[0.72rem] tracking-[0.1em]"
                style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
              >
                {num}
              </span>
              <span
                className="mb-5 grid place-items-center"
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '13px',
                  background: STEEL.SECONDARY,
                  border: `1px solid ${STEEL.BORDER}`,
                  color: STEEL.AMBER,
                }}
              >
                <Icon size={26} strokeWidth={1.7} />
              </span>
              <h3 className="text-[1.2rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
                {title}
              </h3>
              <p className="mt-2.5 text-[0.96rem] text-pretty" style={{ color: STEEL.MUTED }}>
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
