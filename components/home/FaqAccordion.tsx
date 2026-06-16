'use client';

import { useRef, useState } from 'react';
import { STEEL } from './steel-theme';

/**
 * FAQ-аккордеон (стилистика «СибКран»). React-управляемая анимация высоты
 * (.faq-panel max-height). Один источник правды open-состояния на элемент.
 */

const FAQ = [
  {
    q: 'Нужен ли залог за технику?',
    a: 'Нет. Мы работаем без залога — условия предоплаты фиксируются в договоре и обсуждаются индивидуально под ваш проект.',
  },
  {
    q: 'Что будет, если техника сломается на объекте?',
    a: 'Оперативно привозим замену из собственного парка. Это наша зона ответственности — объект не простаивает, а вы не теряете время и деньги.',
  },
  {
    q: 'Какие условия и сроки оплаты?',
    a: 'Работаем по договору с предоплатой. Точные условия зависят от типа техники, срока аренды и объёма — рассчитаем при обращении.',
  },
  {
    q: 'Доставляете ли в удалённые регионы?',
    a: 'Да. Регулярно работаем в Западной Сибири, Казахстане и Якутии. Северная и удалённая логистика — наш профиль уже более 30 лет.',
  },
  {
    q: 'Как быстро вы ответите на заявку?',
    a: 'В течение рабочего дня. Подберём технику под задачу и пришлём расчёт стоимости аренды.',
  },
] as const;

export function FaqAccordion() {
  return (
    <section
      id="faq"
      className="scroll-anchor py-24"
      style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}` }}
    >
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="mx-auto mb-11 max-w-[720px] text-center">
          <span className="eyebrow center">Частые вопросы</span>
          <h2
            className="mx-auto mt-3.5 max-w-[18ch] text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em]"
            style={{ color: STEEL.FG }}
          >
            Коротко о главном
          </h2>
        </div>

        <div className="mx-auto max-w-[820px]">
          {FAQ.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="mb-3 overflow-hidden transition-[border-color] duration-200"
      style={{ background: STEEL.BG, border: `1px solid ${open ? '#4B505B' : STEEL.BORDER}`, borderRadius: '13px' }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-[22px] py-5 text-left text-[1.04rem] font-bold"
        style={{ color: STEEL.FG }}
      >
        {q}
        <span
          className="relative grid shrink-0 place-items-center"
          style={{ width: '26px', height: '26px', border: `1px solid ${STEEL.BORDER}`, borderRadius: '8px', color: STEEL.AMBER }}
          aria-hidden="true"
        >
          <span style={{ position: 'absolute', width: '11px', height: '2px', background: 'currentColor', borderRadius: '2px' }} />
          <span
            style={{
              position: 'absolute',
              width: '2px',
              height: '11px',
              background: 'currentColor',
              borderRadius: '2px',
              transform: open ? 'scaleY(0)' : 'scaleY(1)',
              transition: 'transform .25s',
            }}
          />
        </span>
      </button>
      <div
        ref={panelRef}
        className="faq-panel"
        style={{ maxHeight: open ? `${panelRef.current?.scrollHeight ?? 400}px` : '0px' }}
      >
        <div className="px-[22px] pb-5 text-[0.96rem] text-pretty" style={{ color: STEEL.MUTED }}>
          {a}
        </div>
      </div>
    </div>
  );
}
