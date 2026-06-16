import type { Metadata } from 'next';
import { Boxes, MapPin, CalendarClock, Construction, Drill, Truck } from 'lucide-react';
import { EQUIPMENT, type EquipmentType } from '@/data/equipment';
import { EquipmentCard } from '@/components/catalog/EquipmentCard';
import { CatalogEmptyState } from '@/components/catalog/CatalogEmptyState';
import { Calculator } from '@/components/catalog/Calculator';
import { STEEL } from '@/lib/ui/steel';

/**
 * Страница каталога /catalog (Phase 5 — тёмная тема «steel + hi-vis»).
 *
 * Server Component. Тёмный hero-band со stat-полосой, затем группы техники в порядке
 * CAT-01 (crane → drilling → special) с якорями (#crane / #drilling / #special для
 * навигации из хедера), затем тёмная панель калькулятора.
 *
 * Цвета — hardcoded hex через STEEL / inline style (Tailwind v4 caveat).
 */

export const metadata: Metadata = {
  title: 'Каталог строительной техники в аренду — краны, буровые, спецтехника',
  description:
    'Аренда гусеничных кранов до 500 т, буровых установок BAUER и SANY, экскаваторов и бульдозеров по Западной Сибири, Казахстану и Якутии. Собственный парк, аренда от 1 месяца.',
};

/** Упорядоченные группы: crane → drilling → special (CAT-01). */
const GROUPS = [
  { type: 'crane' as EquipmentType, label: 'Краны', icon: Construction },
  { type: 'drilling' as EquipmentType, label: 'Буровые установки', icon: Drill },
  { type: 'special' as EquipmentType, label: 'Спецтехника', icon: Truck },
] as const;

const STATS = [
  { icon: Boxes, text: 'Собственный парк техники' },
  { icon: MapPin, text: 'Западная Сибирь, Казахстан, Якутия' },
  { icon: CalendarClock, text: 'Аренда от 1 месяца' },
] as const;

function unitsWord(n: number): string {
  if (n === 1) return 'единица';
  if (n >= 2 && n <= 4) return 'единицы';
  return 'единиц';
}

export default function CatalogPage() {
  return (
    <>
      {/* ---------- Hero band ---------- */}
      <section className="relative w-full overflow-hidden" style={{ background: STEEL.BG }}>
        <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <span
          className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(245,166,35,0.16) 0%, rgba(245,166,35,0) 70%)' }}
          aria-hidden="true"
        />
        <div className="relative w-full max-w-[1400px] mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-10 md:pb-14">
          <span
            className="rise-in inline-flex items-center gap-2 font-display text-[12px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: STEEL.AMBER }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STEEL.AMBER }} aria-hidden="true" />
            Каталог техники
          </span>
          <h1
            className="rise-in font-display text-[clamp(34px,6vw,60px)] font-extrabold leading-[1.05] tracking-[-0.02em] mt-4 max-w-[18ch] text-balance"
            style={{ color: STEEL.FG }}
          >
            Тяжёлая строительная техника в аренду
          </h1>
          <p
            className="rise-in-delay text-[16px] md:text-[18px] leading-[1.6] mt-5 max-w-[60ch]"
            style={{ color: STEEL.MUTED }}
          >
            Гусеничные краны, буровые установки и спецтехника для промышленного и
            инфраструктурного строительства. Подберём единицу под задачу и рассчитаем стоимость.
          </p>

          {/* Stat strip */}
          <ul className="rise-in-delay flex flex-wrap items-center gap-x-7 gap-y-3 mt-8">
            {STATS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-[14px]" style={{ color: STEEL.FG }}>
                <Icon size={18} style={{ color: STEEL.AMBER }} strokeWidth={2} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Группы + калькулятор ---------- */}
      <main className="w-full max-w-[1400px] mx-auto px-4 md:px-8 pt-12 md:pt-16 pb-12 md:pb-16">
        {GROUPS.map(({ type, label, icon: Icon }) => {
          const items = EQUIPMENT.filter((e) => e.type === type);

          return (
            <section key={type} id={type} className="scroll-anchor mb-14 md:mb-20 last:mb-0">
              {/* Заголовок группы */}
              <header className="flex items-center gap-4 mb-6">
                <span
                  className="flex items-center justify-center h-11 w-11 shrink-0"
                  style={{ background: STEEL.SECONDARY }}
                  aria-hidden="true"
                >
                  <Icon size={22} style={{ color: STEEL.AMBER }} strokeWidth={2} />
                </span>
                <div className="flex items-baseline gap-3">
                  <h2
                    className="font-display text-[clamp(22px,3.4vw,30px)] font-bold tracking-[-0.02em] leading-[1.05]"
                    style={{ color: STEEL.FG }}
                  >
                    {label}
                  </h2>
                  <span className="text-[13px] font-medium tnum" style={{ color: STEEL.MUTED }}>
                    {items.length} {unitsWord(items.length)}
                  </span>
                </div>
                <span className="hidden sm:block flex-1 h-px ml-2" style={{ background: STEEL.BORDER }} aria-hidden="true" />
              </header>

              {items.length === 0 ? (
                <CatalogEmptyState />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                  {items.map((item) => (
                    <EquipmentCard key={item.slug} item={item} />
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {/* Калькулятор — тёмная панель ниже групп */}
        <div className="mt-16 md:mt-20">
          <Calculator />
        </div>
      </main>
    </>
  );
}
