import { AlertCircle } from 'lucide-react';
import { FALLBACK_PHONE_DISPLAY, FALLBACK_PHONE_E164 } from '@/lib/leads/constants';

/**
 * Inline-состояние полного сбоя каналов (D-05).
 * НЕ заменяет форму — рендерится внутри формы, форма остаётся доступной для повтора.
 * Показывает телефон-fallback (единый источник — lib/leads/constants, T-03-06: только
 * generic-текст, без внутренних ошибок). Тот же номер использует orchestrator в message.
 */
export function FormError() {
  return (
    <div
      role="alert"
      style={{
        backgroundColor: '#FEF2F2',
        border: '1px solid #FECACA',
        borderRadius: '6px',
        padding: '16px',
        marginTop: '16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
      }}
    >
      <AlertCircle
        size={20}
        color="#DC2626"
        aria-hidden="true"
        style={{ flexShrink: 0, marginTop: '2px' }}
      />
      <div>
        <p
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: '#DC2626',
            marginBottom: '4px',
          }}
        >
          Не удалось отправить заявку
        </p>
        <p
          style={{
            fontSize: '14px',
            fontWeight: 400,
            color: '#1C2B3A',
          }}
        >
          Позвоните нам напрямую:{' '}
          <a
            href={`tel:${FALLBACK_PHONE_E164}`}
            style={{
              color: '#0F2A47',
              fontWeight: 700,
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.textDecoration = 'underline';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.textDecoration = 'none';
            }}
          >
            {FALLBACK_PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </div>
  );
}
