import Link from 'next/link';
import { Phone } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { STEEL } from './steel-theme';

/**
 * Фиксированная нижняя панель на мобильных: «Позвонить» + «Оставить заявку»
 * (стилистика «СибКран» — скруглённые кнопки на blur-подложке). md+ скрыта.
 */

export function MobileCallBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex gap-2.5 px-3.5 py-3 md:hidden"
      style={{
        background: 'rgba(20,22,27,0.94)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: `1px solid ${STEEL.BORDER}`,
        paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))',
      }}
    >
      <a
        href={`tel:${CONTACT_PHONE_E164}`}
        className="flex flex-1 items-center justify-center gap-2 py-3.5 text-[0.95rem] font-bold"
        style={{ background: STEEL.SECONDARY, color: STEEL.FG, border: `1px solid ${STEEL.BORDER}`, borderRadius: '11px' }}
      >
        <Phone className="h-[18px] w-[18px]" />
        Позвонить
      </a>
      <Link
        href="/#request"
        className="flex flex-1 items-center justify-center py-3.5 text-[0.95rem] font-bold"
        style={{ background: STEEL.AMBER, color: STEEL.AMBER_INK, borderRadius: '11px' }}
      >
        Оставить заявку
      </Link>
      <span className="sr-only">{CONTACT_PHONE_DISPLAY}</span>
    </div>
  );
}
