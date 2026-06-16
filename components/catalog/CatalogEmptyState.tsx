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
        color="#A4A8B0"
        aria-hidden="true"
        className="mb-4"
      />

      {/* Заголовок */}
      <h3 className="font-display text-[24px] font-extrabold tracking-[-0.02em] leading-[1.25] text-[#F2F3F5] mb-3">
        Техника скоро появится
      </h3>

      {/* Текст */}
      <p className="text-[16px] leading-[1.6] text-[#A4A8B0] max-w-[480px] mb-6">
        Раздел обновляется. Позвоните нам — поможем подобрать нужное оборудование.
      </p>

      {/* CTA */}
      <ButtonPrimary href="tel:+79932901611">
        Позвонить нам
      </ButtonPrimary>
    </div>
  );
}
