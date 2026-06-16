'use client';

import { Phone } from 'lucide-react';
import { STEEL } from '@/lib/ui/steel';

// ── Цветовые константы (Tailwind v4 caveat). Тёмная тема: стальной круг, янтарная иконка. ──
const BG_DEFAULT = STEEL.SECONDARY;
const BG_HOVER = '#343842';

const SHADOW_DEFAULT = '0 4px 16px rgba(0, 0, 0, 0.5)';
const SHADOW_HOVER = '0 6px 20px rgba(0, 0, 0, 0.6)';
const SHADOW_ACTIVE = '0 2px 8px rgba(0, 0, 0, 0.45)';

type FloatingCallButtonProps = {
  onOpen: () => void;
};

/**
 * Плавающая кнопка «Заказать звонок» (LEAD-02, D-02).
 *
 * fixed bottom-right, z-index 40 (ниже Header z-50).
 * Navy #0F2A47 — НЕ orange; orange зарезервирован для primary CTA.
 * 56px desktop / 52px mobile.
 * iOS safe-area: bottom = max(24px, env(safe-area-inset-bottom) + 16px).
 */
export function FloatingCallButton({ onOpen }: FloatingCallButtonProps) {
  return (
    <button
      type="button"
      aria-label="Заказать обратный звонок"
      onClick={onOpen}
      style={{
        position: 'fixed',
        bottom: 'max(24px, calc(env(safe-area-inset-bottom) + 16px))',
        right: '24px',
        zIndex: 40,
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        backgroundColor: BG_DEFAULT,
        border: `1px solid ${STEEL.BORDER}`,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: SHADOW_DEFAULT,
        transition: 'background-color 150ms ease, box-shadow 150ms ease',
        outline: 'none',
        padding: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = BG_HOVER;
        e.currentTarget.style.boxShadow = SHADOW_HOVER;
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = BG_DEFAULT;
        e.currentTarget.style.boxShadow = SHADOW_DEFAULT;
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onMouseDown={(e) => {
        e.currentTarget.style.transform = 'scale(0.96)';
        e.currentTarget.style.boxShadow = SHADOW_ACTIVE;
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = SHADOW_DEFAULT;
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = `2px solid ${STEEL.AMBER}`;
        e.currentTarget.style.outlineOffset = '2px';
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = 'none';
      }}
      // Мобильный размер через className (static Tailwind utility — безопасно в v4)
      className="md:w-[56px] md:h-[56px] w-[52px] h-[52px]"
    >
      <Phone
        aria-hidden="true"
        // Мобильный/desktop размер иконки — static class, безопасно
        className="md:hidden"
        size={20}
        color={STEEL.AMBER}
      />
      <Phone
        aria-hidden="true"
        className="hidden md:block"
        size={22}
        color={STEEL.AMBER}
      />
    </button>
  );
}
