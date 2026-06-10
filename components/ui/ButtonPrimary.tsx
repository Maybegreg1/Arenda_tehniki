'use client';

import type { ReactNode } from 'react';

const BG_DEFAULT = '#F26522';
const BG_HOVER = '#D4541A';

type ButtonPrimaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  /**
   * When provided, renders an <a href> instead of <button>.
   * Preserves all visual properties and focus ring (UI-SPEC §ButtonPrimary link-button note).
   */
  href?: string;
};

const SHARED_CLASSES =
  'h-12 md:h-[52px] min-w-[160px] px-8 rounded-[6px] text-[16px] font-bold text-white cursor-pointer transition-colors duration-150';

const FOCUS_RING = {
  outline: '2px solid #F26522',
  outlineOffset: '2px',
} as const;

/**
 * Primary CTA button — UI-SPEC §Component Contracts / Primary CTA Button.
 * Orange (#F26522) background, white Inter 16px/700, 52px desktop / 48px mobile,
 * min-width 160px, 0 32px padding, 6px radius. Hover darkens to #D4541A.
 *
 * Pass `href` to render as an <a> link with the same visual style.
 *
 * Hover is handled via inline style event handlers because Tailwind v4 cannot
 * resolve a CSS-var hover color inside a client component (UI-SPEC Tailwind v4 caveat).
 */
export function ButtonPrimary({
  children,
  className = '',
  type = 'button',
  href,
}: ButtonPrimaryProps) {
  const sharedProps = {
    className: `${SHARED_CLASSES} inline-flex items-center justify-center ${className}`,
    style: { backgroundColor: BG_DEFAULT, ...FOCUS_RING },
    onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      (e.currentTarget as HTMLElement).style.backgroundColor = BG_HOVER;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      (e.currentTarget as HTMLElement).style.backgroundColor = BG_DEFAULT;
    },
  };

  if (href !== undefined) {
    return (
      <a href={href} {...sharedProps}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} {...sharedProps}>
      {children}
    </button>
  );
}
