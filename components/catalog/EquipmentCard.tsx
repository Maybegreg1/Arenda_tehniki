/**
 * EquipmentCard — серверный компонент карточки единицы техники
 * (Phase 5 — тёмная тема «steel + hi-vis»).
 *
 * Server Component (нет 'use client'). Hover через Tailwind group/group-hover —
 * CSS-only, безопасно для серверного рендеринга.
 *
 * Цвета — hardcoded hex / Tailwind arbitrary values (тёмная палитра STEEL).
 * Янтарь #F5A623 — только акцент (цена, CTA через ButtonPrimary).
 *
 * CTA «Оставить заявку» — ButtonPrimary href=buildRequestHref(slug, 1) → /?equipment=…&months=1#request
 * CTA «Подробнее» — ButtonSecondary href="/catalog/{slug}"
 * Slug берётся ИСКЛЮЧИТЕЛЬНО из типизированного item: Equipment (T-02-03 mitigate).
 */
import Image from 'next/image';
import type { Equipment, EquipmentType } from '@/data/equipment';
import { formatPrice, buildRequestHref } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { ButtonSecondary } from '@/components/ui/ButtonSecondary';

type EquipmentCardProps = {
  item: Equipment;
};

const TYPE_LABEL: Record<EquipmentType, string> = {
  crane: 'Кран',
  drilling: 'Буровая установка',
  special: 'Спецтехника',
};

/** Первые N пар из specs для компактного списка на карточке. */
function takeSpecs(specs: Record<string, string>, count: number): [string, string][] {
  return Object.entries(specs).slice(0, count);
}

export function EquipmentCard({ item }: EquipmentCardProps) {
  const specEntries = takeSpecs(item.specs, 3);
  const hasPrice = item.monthlyRateRub !== null;
  const isStudio = item.photoStyle === 'studio';

  return (
    <article
      className={[
        'group relative flex flex-col',
        'bg-[#1E2128] overflow-hidden',
        'border border-[#383C45]',
        'transition-[box-shadow,border-color,transform] duration-200 ease-out',
        'hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]',
        'hover:border-[#545964] hover:-translate-y-1',
        'focus-within:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]',
        'focus-within:border-[#545964]',
      ].join(' ')}
    >
      {/* Фото 4:3 — единая подача: studio (рендер на белом) на светлой плитке,
          scene (полевой кадр) кадрированно + затемнение под тёмную тему. */}
      <div
        className="relative w-full aspect-[4/3] overflow-hidden"
        style={
          isStudio
            ? { background: 'linear-gradient(160deg, #FAFBFC 0%, #E7EBF0 100%)' }
            : { background: '#23262D' }
        }
      >
        <Image
          src={item.imageSrc}
          alt={item.imageAlt}
          fill
          className={[
            'transition-transform duration-500 ease-out group-hover:scale-[1.05]',
            isStudio ? 'object-contain p-6' : 'object-cover',
          ].join(' ')}
          style={isStudio ? undefined : { filter: 'saturate(0.9) brightness(0.88) contrast(1.02)' }}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {/* scene: затемнение сверху (под бейдж) и снизу — для цельности с тёмной темой */}
        {!isStudio && (
          <span
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.50) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.45) 100%)',
            }}
            aria-hidden="true"
          />
        )}
        <span
          className="absolute top-3 left-3 font-display text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1"
          style={{
            background: 'rgba(20,22,28,0.85)',
            color: '#F2F3F5',
            backdropFilter: 'blur(4px)',
          }}
        >
          {TYPE_LABEL[item.type]}
        </span>
      </div>

      {/* Контент */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-display text-[19px] font-semibold leading-[1.15] text-[#F2F3F5] line-clamp-2 mb-3">
          {item.name}
        </h3>

        {/* Характеристики */}
        <dl className="flex flex-col gap-1.5 mb-5">
          {specEntries.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 text-[13.5px] leading-[1.4]">
              <dt className="text-[#A4A8B0] shrink-0">{label}</dt>
              <span className="flex-1 mx-1 border-b border-dotted border-[#383C45] translate-y-[-3px]" aria-hidden="true" />
              <dd className="text-[#F2F3F5] font-medium text-right shrink-0">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Цена */}
        <div className="mt-auto mb-4">
          {hasPrice ? (
            <p className="flex items-baseline gap-1.5">
              <span className="text-[13px] text-[#A4A8B0]">от</span>
              <span className="font-display text-[26px] font-bold leading-none text-[#F5A623] tnum">
                {formatPrice(item.monthlyRateRub as number)}
              </span>
              <span className="text-[14px] font-medium text-[#A4A8B0]">₽/мес</span>
            </p>
          ) : (
            <p className="font-display text-[20px] font-semibold leading-none text-[#F2F3F5]">
              Цена по запросу
            </p>
          )}
          <p className="text-[12.5px] leading-[1.4] text-[#6E727B] mt-1.5">
            Ориентировочная цена · аренда от 1 месяца
          </p>
        </div>

        {/* CTA */}
        <div className="flex flex-col gap-2">
          <ButtonPrimary href={buildRequestHref(item.slug, 1)} className="w-full">
            Оставить заявку
          </ButtonPrimary>
          <ButtonSecondary href={`/catalog/${item.slug}`} className="w-full">
            Подробнее
          </ButtonSecondary>
        </div>
      </div>
    </article>
  );
}
