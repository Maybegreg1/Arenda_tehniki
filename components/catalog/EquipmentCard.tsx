/**
 * EquipmentCard — серверный компонент карточки единицы техники (Phase 2 redesign).
 *
 * Server Component (нет 'use client'). Hover через Tailwind group/group-hover —
 * CSS-only, безопасно для серверного рендеринга.
 *
 * Цвета — hardcoded hex / Tailwind arbitrary values. Оранжевый #F26522 только в CTA
 * и hover-индикаторе (UI-SPEC §Accent Color Reservation).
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

  return (
    <article
      className={[
        'group relative flex flex-col',
        'bg-white rounded-[10px] overflow-hidden',
        'border border-[#E2E8F0]',
        'transition-[box-shadow,border-color,transform] duration-200 ease-out',
        'hover:shadow-[0_18px_40px_-12px_rgba(15,42,71,0.28)]',
        'hover:border-[#B0BEC5] hover:-translate-y-1',
        'focus-within:shadow-[0_18px_40px_-12px_rgba(15,42,71,0.28)]',
        'focus-within:border-[#B0BEC5]',
      ].join(' ')}
    >
      {/* Фото 4:3 с zoom-on-hover + бейдж типа */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#0F2A47]">
        <Image
          src={item.imageSrc}
          alt={item.imageAlt}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {/* Лёгкий нижний градиент для легибельности бейджа на светлых фото */}
        <span
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(10,31,56,0.32) 0%, rgba(10,31,56,0) 38%)' }}
          aria-hidden="true"
        />
        <span
          className="absolute top-3 left-3 font-display text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-[4px]"
          style={{
            background: 'rgba(10,31,56,0.82)',
            color: '#FFFFFF',
            backdropFilter: 'blur(4px)',
          }}
        >
          {TYPE_LABEL[item.type]}
        </span>
      </div>

      {/* Контент */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-display text-[19px] font-semibold leading-[1.15] text-[#0F2A47] line-clamp-2 mb-3">
          {item.name}
        </h3>

        {/* Характеристики */}
        <dl className="flex flex-col gap-1.5 mb-5">
          {specEntries.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 text-[13.5px] leading-[1.4]">
              <dt className="text-[#5A6B7B] shrink-0">{label}</dt>
              <span className="flex-1 mx-1 border-b border-dotted border-[#D8E0E8] translate-y-[-3px]" aria-hidden="true" />
              <dd className="text-[#1C2B3A] font-medium text-right shrink-0">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Цена */}
        <div className="mt-auto mb-4">
          {hasPrice ? (
            <p className="flex items-baseline gap-1.5">
              <span className="text-[13px] text-[#5A6B7B]">от</span>
              <span className="font-display text-[26px] font-bold leading-none text-[#0F2A47] tnum">
                {formatPrice(item.monthlyRateRub as number)}
              </span>
              <span className="text-[14px] font-medium text-[#5A6B7B]">₽/мес</span>
            </p>
          ) : (
            <p className="font-display text-[20px] font-semibold leading-none text-[#0F2A47]">
              Цена по запросу
            </p>
          )}
          <p className="text-[12.5px] leading-[1.4] text-[#8899AA] mt-1.5">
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
