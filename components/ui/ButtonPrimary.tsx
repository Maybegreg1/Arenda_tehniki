'use client';

import type { ReactNode } from 'react';

import { STEEL } from '@/lib/ui/steel';

const BG_DEFAULT = STEEL.AMBER;
const BG_HOVER = '#FFB733';
const SHADOW_DEFAULT = '0 8px 24px -8px rgba(245,166,35,.5)';
const SHADOW_HOVER = '0 10px 30px -8px rgba(245,166,35,.6)';

type ButtonPrimaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  /**
   * When provided, renders an <a href> instead of <button>.
   * Preserves all visual properties and focus ring.
   */
  href?: string;
};

// Manrope grotesk, mixed-case, rounded 11px with hi-vis amber glow
// (stylistics from the СибКран handoff). Comfortable 48px touch target.
const SHARED_CLASSES =
  'inline-flex items-center justify-center gap-2.5 h-12 px-6 text-[0.98rem] font-bold whitespace-nowrap cursor-pointer transition-[transform,background-color,box-shadow] duration-150';

const FOCUS_RING = {
  outline: `2px solid ${STEEL.AMBER}`,
  outlineOffset: '2px',
} as const;

/**
 * Primary CTA — amber background, ink text, rounded glow.
 * Pass `href` to render as an <a> link with the same visual style.
 *
 * Hover handled via inline style handlers (Tailwind v4 caveat: CSS-var hover
 * colours don't resolve inside client components).
 */
export function ButtonPrimary({
  children,
  className = '',
  type = 'button',
  href,
}: ButtonPrimaryProps) {
  const sharedProps = {
    className: `${SHARED_CLASSES} ${className}`,
    style: {
      backgroundColor: BG_DEFAULT,
      color: STEEL.AMBER_INK,
      borderRadius: '11px',
      boxShadow: SHADOW_DEFAULT,
      ...FOCUS_RING,
    },
    onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      const el = e.currentTarget as HTMLElement;
      el.style.backgroundColor = BG_HOVER;
      el.style.boxShadow = SHADOW_HOVER;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      const el = e.currentTarget as HTMLElement;
      el.style.backgroundColor = BG_DEFAULT;
      el.style.boxShadow = SHADOW_DEFAULT;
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
