'use client';

import type { ReactNode } from 'react';

const BG_DEFAULT = 'transparent';
const BG_HOVER = 'rgba(242, 101, 34, 0.08)';

type ButtonSecondaryProps = {
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  /**
   * When provided, renders an <a href> instead of <button>.
   * Used for «Подробнее о технике» → /catalog/{slug} (UI-SPEC §ButtonSecondary).
   */
  href?: string;
};

const SHARED_CLASSES =
  'h-12 md:h-[52px] min-w-[140px] px-8 rounded-[6px] text-[16px] font-bold cursor-pointer transition-colors duration-150 border-2 border-[#F26522]';

const FOCUS_RING = {
  outline: '2px solid #F26522',
  outlineOffset: '2px',
} as const;

/**
 * Secondary CTA button — UI-SPEC §ButtonSecondary (Outlined).
 * Transparent background with #F26522 border and text; hover fills with rgba(242,101,34,0.08).
 * 52px desktop / 48px mobile, min-width 140px, 0 32px padding, 6px radius.
 *
 * Pass `href` to render as an <a> link (e.g. «Подробнее о технике» → /catalog/{slug}).
 *
 * Hover is handled via inline style event handlers because Tailwind v4 cannot
 * resolve a CSS-var hover color inside a client component (UI-SPEC Tailwind v4 caveat).
 */
export function ButtonSecondary({
  children,
  className = '',
  type = 'button',
  href,
}: ButtonSecondaryProps) {
  const sharedProps = {
    className: `${SHARED_CLASSES} inline-flex items-center justify-center ${className}`,
    style: { backgroundColor: BG_DEFAULT, color: '#F26522', ...FOCUS_RING },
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
