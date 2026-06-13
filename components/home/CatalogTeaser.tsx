import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Calculator } from 'lucide-react';
import { STEEL } from './steel-theme';

/**
 * Превью каталога — 3 категории-карточки со ссылками на реальные якоря /catalog.
 * Изображения — временные (из v0); под замену на реальные фото парка.
 */

const CATALOG = [
  {
    id: 'crane',
    href: '/catalog#crane',
    name: 'Гусеничные краны',
    spec: 'Грузоподъёмность до 250 т',
    text: 'Краны для монтажа металлоконструкций, обустройства кустовых площадок и тяжёлого подъёма.',
    image: '/images/crane.png',
    tags: ['Монтаж', 'Нефтегаз', 'Инфраструктура'],
  },
  {
    id: 'drilling',
    href: '/catalog#drilling',
    name: 'Буровые установки',
    spec: 'Глубина бурения до 60 м',
    text: 'Установки для свайных полей, фундаментов и инженерных изысканий в сложных грунтах.',
    image: '/images/drill-rig.png',
    tags: ['Сваи', 'Фундаменты', 'Изыскания'],
  },
  {
    id: 'special',
    href: '/catalog#special',
    name: 'Спецтехника',
    spec: 'Экскаваторы и бульдозеры',
    text: 'Земляные работы, планировка и подготовка площадок под строительство и инфраструктуру.',
    image: '/images/special.png',
    tags: ['Земляные работы', 'Планировка', 'Дороги'],
  },
] as const;

export function CatalogTeaser() {
  return (
    <section
      id="catalog"
      style={{ background: STEEL.SECONDARY, borderBottom: `1px solid ${STEEL.BORDER}` }}
      className="py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span
              className="font-display text-sm font-semibold uppercase tracking-[0.18em]"
              style={{ color: STEEL.AMBER }}
            >
              Парк техники
            </span>
            <h2
              className="font-display mt-4 text-3xl font-bold uppercase leading-tight tracking-tight text-balance sm:text-4xl"
              style={{ color: STEEL.FG }}
            >
              Каталог — от кранов до спецтехники
            </h2>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 self-start font-display text-sm font-semibold uppercase tracking-wide transition-colors sm:self-auto"
            style={{ color: STEEL.FG }}
          >
            Весь каталог
            <ArrowUpRight className="h-4 w-4" style={{ color: STEEL.AMBER }} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CATALOG.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col border border-[#383C45] transition-[border-color,transform] duration-200 ease-out hover:border-[#5A6470] hover:-translate-y-1"
              style={{ background: STEEL.CARD }}
            >
              <div
                className="relative aspect-[4/3] overflow-hidden"
                style={{ background: STEEL.STEEL }}
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <span
                  className="absolute left-0 top-4 px-3 py-1 font-display text-xs font-semibold uppercase tracking-wide"
                  style={{ background: STEEL.AMBER, color: STEEL.AMBER_INK }}
                >
                  {item.spec}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3
                  className="font-display text-xl font-semibold uppercase tracking-wide"
                  style={{ color: STEEL.FG }}
                >
                  {item.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: STEEL.MUTED }}>
                  {item.text}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-xs font-medium"
                      style={{ border: `1px solid ${STEEL.BORDER}`, color: STEEL.MUTED }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center justify-center gap-2 px-4 py-3 font-display text-sm font-semibold uppercase tracking-wide transition-colors"
                  style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.SECONDARY, color: STEEL.FG }}
                >
                  <Calculator className="h-4 w-4" style={{ color: STEEL.AMBER }} />
                  Узнать стоимость
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
