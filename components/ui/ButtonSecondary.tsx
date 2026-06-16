'use client';

import type { ReactNode } from 'react';

import { STEEL } from '@/lib/ui/steel';

const BG_DEFAULT = STEEL.SECONDARY;
const BG_HOVER = '#30343D';
const BORDER_DEFAULT = STEEL.BORDER;
const BORDER_HOVER = '#4B505B';

type ButtonSecondaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  /** When provided, renders an <a href> instead of <button>. */
  href?: string;
};

// Ghost variant — raised steel surface + hairline border, neutral text
// (stylistics from the СибКран handoff). Matches the primary's geometry.
const SHARED_CLASSES =
  'inline-flex items-center justify-center gap-2.5 h-12 px-6 text-[0.98rem] font-bold whitespace-nowrap cursor-pointer transition-[transform,background-color,border-color] duration-150';

const FOCUS_RING = {
  outline: `2px solid ${STEEL.AMBER}`,
  outlineOffset: '2px',
} as const;

/**
 * Secondary CTA — neutral "ghost" button (raised surface + border).
 * Pass `href` to render as an <a> link with the same visual style.
 */
export function ButtonSecondary({
  children,
  className = '',
  type = 'button',
  href,
}: ButtonSecondaryProps) {
  const sharedProps = {
    className: `${SHARED_CLASSES} ${className}`,
    style: {
      backgroundColor: BG_DEFAULT,
      color: STEEL.FG,
      border: `1px solid ${BORDER_DEFAULT}`,
      borderRadius: '11px',
      ...FOCUS_RING,
    },
    onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      const el = e.currentTarget as HTMLElement;
      el.style.backgroundColor = BG_HOVER;
      el.style.borderColor = BORDER_HOVER;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      const el = e.currentTarget as HTMLElement;
      el.style.backgroundColor = BG_DEFAULT;
      el.style.borderColor = BORDER_DEFAULT;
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
