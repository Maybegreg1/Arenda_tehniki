import type { Metadata } from 'next';
import { EQUIPMENT, type EquipmentType } from '@/data/equipment';
import { EquipmentCard } from '@/components/catalog/EquipmentCard';
import { CatalogEmptyState } from '@/components/catalog/CatalogEmptyState';
import { Calculator } from '@/components/catalog/Calculator';

/**
 * Страница каталога /catalog.
 *
 * Server Component. Группирует технику по типу в порядке CAT-01:
 *   crane → drilling → special
 * Под группами — секция калькулятора (client component Calculator).
 *
 * Фон страницы #F4F6F9 наследуется из body в layout.tsx.
 * Цвета — hardcoded hex (Tailwind v4 caveat, нет var(--color-*)).
 */

export const metadata: Metadata = {
  title: 'Каталог строительной техники в аренду',
  description:
    'Аренда гусеничных кранов, буровых установок и спецтехники с оператором по Западной Сибири, Казахстану и Якутии. Краны до 500 т, буровые BAUER и SANY, экскаваторы и бульдозеры.',
};

/** Упорядоченные группы: crane → drilling → special (CAT-01). */
const GROUPS = [
  { type: 'crane' as EquipmentType, label: 'Краны' },
  { type: 'drilling' as EquipmentType, label: 'Буровые установки' },
  { type: 'special' as EquipmentType, label: 'Спецтехника' },
] as const;

export default function CatalogPage() {
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-12 md:pb-16">
      {/* Заголовок страницы: 32px/700/#0F2A47 */}
      <h1 className="text-[32px] font-bold leading-[1.2] text-[#0F2A47] mb-2">
        Каталог строительной техники в аренду
      </h1>

      {/* Подзаголовок: 16px/400/#8899AA — декоративный (UI-SPEC: допустимо) */}
      <p
        className="text-[16px] leading-[1.6] mb-12"
        style={{ color: '#8899AA' }}
      >
        Гусеничные краны, буровые установки и спецтехника — аренда с оператором
        по Западной Сибири, Казахстану и Якутии
      </p>

      {/* Группы техники */}
      {GROUPS.map((group, index) => {
        const items = EQUIPMENT.filter((e) => e.type === group.type);

        return (
          <section
            key={group.type}
            className={index === 0 ? 'mb-12' : 'mt-12 mb-12'}
            aria-labelledby={`group-heading-${group.type}`}
          >
            {/* Заголовок группы с навигационным акцент-баром (UI-SPEC §Catalog Group Heading) */}
            <h2
              id={`group-heading-${group.type}`}
              className="flex items-center gap-3 text-[24px] font-bold leading-[1.25] text-[#0F2A47] mb-6"
            >
              {/* Декоративный левый акцент-бар: 4px × 1em, navy, radius 2px */}
              <span
                className="w-1 h-6 rounded-sm shrink-0"
                style={{ background: '#0F2A47' }}
                aria-hidden="true"
              />
              {group.label}
            </h2>

            {/* Карточки или пустое состояние */}
            {items.length === 0 ? (
              <CatalogEmptyState />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {items.map((item) => (
                  <EquipmentCard key={item.slug} item={item} />
                ))}
              </div>
            )}
          </section>
        );
      })}

      {/* Секция калькулятора — отдельная, ниже групп (UI-SPEC §Calculator placement) */}
      <Calculator />
    </main>
  );
}
