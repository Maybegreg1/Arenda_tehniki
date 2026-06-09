'use client';

import type { ReactNode } from 'react';

const BG_DEFAULT = '#F26522';
const BG_HOVER = '#D4541A';

type ButtonPrimaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
};

/**
 * Primary CTA button — UI-SPEC §Component Contracts / Primary CTA Button.
 * Orange (#F26522) background, white Inter 16px/700, 52px desktop / 48px mobile,
 * min-width 160px, 0 32px padding, 6px radius. Hover darkens to #D4541A.
 *
 * Hover is handled via inline style event handlers because Tailwind v4 cannot
 * resolve a CSS-var hover color inside a client component (UI-SPEC Tailwind v4 caveat).
 */
export function ButtonPrimary({
  children,
  className = '',
  type = 'button',
}: ButtonPrimaryProps) {
  return (
    <button
      type={type}
      className={`h-12 md:h-[52px] min-w-[160px] px-8 rounded-[6px] text-[16px] font-bold text-white cursor-pointer transition-colors duration-150 ${className}`}
      style={{ backgroundColor: BG_DEFAULT }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = BG_HOVER;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = BG_DEFAULT;
      }}
    >
      {children}
    </button>
  );
}
