import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STEEL } from './steel-theme';

/**
 * Каталог-превью — 3 направления карточками со спец-списками (стилистика «СибКран»).
 * Изображения временные; ссылки ведут на реальный каталог (/catalog#<тип>).
 */

const CATALOG = [
  {
    id: 'crane',
    href: '/catalog#crane',
    name: 'Гусеничные краны',
    tag: '// до 250 т',
    image: '/images/crane.png',
    cta: 'Запросить кран',
    specs: [
      { k: 'Грузоподъёмность', v: 'до 250 т' },
      { k: 'Тип', v: 'гусеничный' },
      { k: 'Монтаж · подъём', v: 'тяжёлых грузов' },
    ],
  },
  {
    id: 'drilling',
    href: '/catalog#drilling',
    name: 'Буровые установки',
    tag: '// сваи · геология',
    image: '/images/drill-rig.png',
    cta: 'Запросить буровую',
    specs: [
      { k: 'Назначение', v: 'сваи · разведка' },
      { k: 'Грунты', v: 'любой сложности' },
      { k: 'Оператор', v: 'по запросу' },
    ],
  },
  {
    id: 'special',
    href: '/catalog#special',
    name: 'Спецтехника',
    tag: '// земляные работы',
    image: '/images/special.png',
    cta: 'Запросить технику',
    specs: [
      { k: 'Экскаваторы', v: 'гусеничные' },
      { k: 'Бульдозеры', v: 'разных классов' },
      { k: 'Работы', v: 'земляные · планировка' },
    ],
  },
] as const;

export function CatalogTeaser() {
  return (
    <section id="tehnika" className="scroll-anchor pb-24" style={{ background: STEEL.BG }}>
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <div className="mb-11 max-w-[720px]">
          <span className="eyebrow">Каталог техники</span>
          <h2
            className="mt-3.5 max-w-[18ch] text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em]"
            style={{ color: STEEL.FG }}
          >
            Что можно арендовать
          </h2>
          <p className="mt-4 text-[1.05rem] text-pretty" style={{ color: STEEL.MUTED }}>
            Три ключевых направления. По каждой позиции подберём модель под задачу и площадку.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CATALOG.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#383C45] transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-[#4B505B]"
              style={{ background: STEEL.CARD }}
            >
              <div className="relative aspect-[4/3]" style={{ borderBottom: `1px solid ${STEEL.BORDER}`, background: STEEL.STEEL }}>
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <span
                  className="absolute left-3.5 top-3.5 px-2.5 py-[5px] text-[0.68rem] tracking-[0.08em]"
                  style={{
                    color: STEEL.AMBER,
                    background: 'rgba(22,24,29,.7)',
                    border: `1px solid ${STEEL.BORDER}`,
                    borderRadius: '7px',
                    fontFamily: 'var(--font-plex-mono), monospace',
                  }}
                >
                  {item.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-[22px]">
                <h3 className="text-[1.18rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
                  {item.name}
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2">
                  {item.specs.map((s) => (
                    <li
                      key={s.k}
                      className="flex justify-between pb-[7px] text-[0.86rem]"
                      style={{
                        borderBottom: `1px dashed ${STEEL.BORDER}`,
                        color: STEEL.MUTED,
                        fontFamily: 'var(--font-plex-mono), monospace',
                      }}
                    >
                      {s.k}
                      <b className="font-sans font-semibold" style={{ color: STEEL.FG }}>
                        {s.v}
                      </b>
                    </li>
                  ))}
                </ul>
                <span
                  className="mt-auto inline-flex items-center gap-2 pt-5 text-[0.92rem] font-bold"
                  style={{ color: STEEL.AMBER }}
                >
                  {item.cta}
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
