/**
 * EquipmentCard — серверный компонент карточки единицы техники.
 *
 * Server Component (нет 'use client'). Hover через Tailwind group/group-hover —
 * CSS-only, безопасно для серверного рендеринга (без onMouseEnter).
 *
 * Цвета — hardcoded hex (Tailwind v4 caveat: CSS-переменные не разрешаются внутри
 * некоторых контекстов). Оранжевый #F26522 только в CTA-кнопках (per UI-SPEC §Accent
 * Color Reservation).
 *
 * CTA «Оставить заявку» — ButtonPrimary href="/#request?equipment={slug}&months=1"
 * CTA «Подробнее о технике» — ButtonSecondary href="/catalog/{slug}"
 * Slug берётся ИСКЛЮЧИТЕЛЬНО из типизированного item: Equipment (T-02-03 mitigate).
 */
import Image from 'next/image';
import type { Equipment } from '@/data/equipment';
import { formatPrice } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { ButtonSecondary } from '@/components/ui/ButtonSecondary';

type EquipmentCardProps = {
  item: Equipment;
};

/**
 * Возвращает первые N пар из specs (Record<string, string>).
 * На карточке показываем 2–3 характеристики (UI-SPEC §Equipment Card).
 */
function takeSpecs(specs: Record<string, string>, count: number): [string, string][] {
  return Object.entries(specs).slice(0, count);
}

export function EquipmentCard({ item }: EquipmentCardProps) {
  const specEntries = takeSpecs(item.specs, 3);

  return (
    <article
      className={[
        'group',
        'bg-[#FFFFFF]',
        'border border-[#E2E8F0]',
        'rounded-[6px]',
        'overflow-hidden',
        'transition-[box-shadow,border-color] duration-150',
        'hover:shadow-[0_4px_16px_rgba(15,42,71,0.10)]',
        'hover:border-[#B0BEC5]',
        'focus-within:shadow-[0_4px_16px_rgba(15,42,71,0.10)]',
        'focus-within:border-[#B0BEC5]',
      ].join(' ')}
    >
      {/* Фото 16:9, верхние углы скруглены, нижние — нет (overflow-hidden на article) */}
      <div className="relative w-full aspect-video bg-[#F4F6F9]">
        <Image
          src={item.imageSrc}
          alt={item.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>

      {/* Текстовая область — padding 16px (md token) */}
      <div className="p-4 flex flex-col gap-0">
        {/* Заголовок h3: 16px/700, max 2 строки */}
        <h3
          className="text-[16px] font-bold leading-[1.3] text-[#1C2B3A] line-clamp-2 mb-2"
        >
          {item.name}
        </h3>

        {/* Список 2–3 характеристик */}
        <ul className="flex flex-col gap-1 mb-3" aria-label="Характеристики">
          {specEntries.map(([label, value]) => (
            <li key={label} className="text-[14px] leading-[1.4]">
              <span className="text-[#5A6B7B]">{label}:</span>{' '}
              <span className="text-[#1C2B3A]">{value}</span>
            </li>
          ))}
        </ul>

        {/* Блок цены */}
        <div className="mb-4">
          {item.monthlyRateRub !== null ? (
            <p className="text-[16px] font-bold leading-[1.4] text-[#1C2B3A] mb-1">
              от {formatPrice(item.monthlyRateRub)} ₽/мес
            </p>
          ) : (
            <p className="text-[14px] leading-[1.4] text-[#5A6B7B] mb-1">
              Цена по запросу
            </p>
          )}
          {/* Дисклеймер (всегда показывается) */}
          <p className="text-[14px] leading-[1.4] text-[#5A6B7B]">
            Ориентировочная цена · оператор включён · мин. 1 мес
          </p>
        </div>

        {/* CTA-ряд: flex, gap 8px */}
        <div className="flex flex-wrap gap-2">
          <ButtonPrimary href={`/#request?equipment=${item.slug}&months=1`}>
            Оставить заявку
          </ButtonPrimary>
          <ButtonSecondary href={`/catalog/${item.slug}`}>
            Подробнее о технике
          </ButtonSecondary>
        </div>
      </div>
    </article>
  );
}
