import { CircleCheck } from 'lucide-react';
import { STEEL } from '@/lib/ui/steel';

type FormSuccessProps = {
  /** Заголовок успеха — дефолт для полной формы (D-03) */
  heading?: string;
  /** Тело успеха — дефолт «Свяжемся в течение рабочего дня.» (D-03) */
  body?: string;
  /** Опциональный сброс формы в idle — показывает «Отправить ещё одну заявку» */
  onReset?: () => void;
};

/**
 * Состояние успешной отправки формы (D-03).
 * Заменяет форму при state.status === 'success'.
 *
 * Принимает heading/body для переиспользования в модалке (план 04)
 * с другим heading «Перезвоним в ближайшее время».
 * Дефолты соответствуют полной форме заявки.
 */
export function FormSuccess({
  heading = 'Заявка принята',
  body = 'Свяжемся в течение рабочего дня.',
  onReset,
}: FormSuccessProps) {
  return (
    <div
      aria-live="polite"
      style={{
        backgroundColor: STEEL.OK_BG,
        border: `1px solid ${STEEL.OK_BORDER}`,
        borderRadius: '2px',
        padding: '32px',
        width: '100%',
      }}
    >
      <CircleCheck
        size={32}
        color={STEEL.OK_FG}
        aria-hidden="true"
        style={{ display: 'block', marginBottom: '16px' }}
      />
      <h3
        style={{
          fontSize: '24px',
          fontWeight: 700,
          lineHeight: '1.25',
          color: STEEL.OK_FG,
          marginBottom: '8px',
        }}
      >
        {heading}
      </h3>
      <p
        style={{
          fontSize: '16px',
          fontWeight: 400,
          lineHeight: '1.6',
          color: STEEL.FG,
        }}
      >
        {body}
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          style={{
            marginTop: '16px',
            fontSize: '14px',
            fontWeight: 400,
            color: STEEL.MUTED,
            textDecoration: 'underline',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          Отправить ещё одну заявку
        </button>
      )}
    </div>
  );
}
