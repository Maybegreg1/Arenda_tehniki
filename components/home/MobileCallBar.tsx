import Link from 'next/link';
import { Phone } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { STEEL } from './steel-theme';

/**
 * Фиксированная нижняя панель на мобильных: «Позвонить» + «Оставить заявку».
 * Рендерится только на главной (Phase 5 PoC). md+ скрыта.
 */

export function MobileCallBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 md:hidden"
      style={{ borderTop: `1px solid ${STEEL.BORDER}`, background: 'rgba(22,24,29,0.97)' }}
    >
      <a
        href={`tel:${CONTACT_PHONE_E164}`}
        className="flex items-center justify-center gap-2 py-3.5 font-display text-sm font-semibold uppercase tracking-wide"
        style={{ borderRight: `1px solid ${STEEL.BORDER}`, color: STEEL.FG }}
      >
        <Phone className="h-4 w-4" style={{ color: STEEL.AMBER }} />
        Позвонить
      </a>
      <Link
        href="/#request"
        className="flex items-center justify-center py-3.5 font-display text-sm font-semibold uppercase tracking-wide"
        style={{ background: STEEL.AMBER, color: STEEL.AMBER_INK }}
      >
        Оставить заявку
      </Link>
      <span className="sr-only">{CONTACT_PHONE_DISPLAY}</span>
    </div>
  );
}
