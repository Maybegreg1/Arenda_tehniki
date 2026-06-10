/**
 * CatalogEmptyState — серверный компонент для пустой группы каталога.
 *
 * Server Component (нет директивы 'use client'). Показывается когда массив
 * техники в группе пуст — защитное поведение (в v1 со статическими данными
 * не должно происходить, но должно обрабатываться, per UI-SPEC §Catalog Empty State).
 *
 * Цвета — hardcoded hex (Tailwind v4 caveat). Оранжевый #F26522 только в CTA
 * (per UI-SPEC §Accent Color Reservation).
 */
import { HardHat } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

export function CatalogEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {/* Иконка 48×48 */}
      <HardHat
        size={48}
        color="#5A6B7B"
        aria-hidden="true"
        className="mb-4"
      />

      {/* Заголовок: 24px/700/#1C2B3A */}
      <h3 className="text-[24px] font-bold leading-[1.25] text-[#1C2B3A] mb-3">
        Техника скоро появится
      </h3>

      {/* Текст: 16px/400/#5A6B7B */}
      <p className="text-[16px] leading-[1.6] text-[#5A6B7B] max-w-[480px] mb-6">
        Раздел обновляется. Позвоните нам — поможем подобрать нужное оборудование.
      </p>

      {/* CTA */}
      <ButtonPrimary href="tel:+79932901611">
        Позвонить нам
      </ButtonPrimary>
    </div>
  );
}
