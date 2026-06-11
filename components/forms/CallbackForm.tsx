'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { submitLead } from '@/app/actions/submitLead';
import { FormSuccess } from '@/components/forms/FormSuccess';
import { FormError } from '@/components/forms/FormError';

// ── Цветовые константы (Tailwind v4 caveat — только hardcoded hex в client-компонентах) ──
const BORDER_DEFAULT = '#B0BEC5';
const BORDER_HOVER = '#0F2A47';
const BORDER_FOCUS = '#0F2A47';
const BORDER_ERROR = '#DC2626';
const FOCUS_RING_COLOR = '#F26522';

const BG_SUBMIT_DEFAULT = '#F26522';
const BG_SUBMIT_HOVER = '#D4541A';
const BG_SUBMIT_PENDING = '#8899AA';

type CallbackFormProps = {
  /** Опциональный колбэк — модалка может отреагировать на успех (НЕ закрывается автоматически, D-03) */
  onSuccess?: () => void;
};

/**
 * Компактная форма обратного звонка (LEAD-02, D-01).
 * Только имя + телефон — без comment/equipment/months.
 * formType=звонок → leadSchemaCallback на сервере.
 * Honeypot name="website" sr-only (D-09, T-03-04).
 * 152-ФЗ согласие под кнопкой (D-11).
 * Успех — FormSuccess с «Перезвоним в ближайшее время» (D-03),
 *   модалка НЕ закрывается автоматически.
 */
export function CallbackForm({ onSuccess }: CallbackFormProps) {
  const [state, action, pending] = useActionState(submitLead, { status: 'idle' });
  const sourcePageRef = useRef<HTMLInputElement>(null);
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitHovered, setSubmitHovered] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [phoneValue, setPhoneValue] = useState('');

  // D-07: sourcePage — страница-источник заявки (client-side pathname)
  useEffect(() => {
    if (sourcePageRef.current) {
      sourcePageRef.current.value = document.location.pathname;
    }
  }, []);

  // Вызвать onSuccess при переходе в success (не закрывать автоматически — D-03)
  useEffect(() => {
    if (state.status === 'success') {
      onSuccess?.();
    }
  }, [state.status, onSuccess]);

  // Стиль border для поля с учётом ошибок, фокуса и hover
  const fieldBorderStyle = (fieldName: string): string => {
    const hasError =
      state.status === 'validation' &&
      state.errors[fieldName] &&
      state.errors[fieldName].length > 0;
    if (hasError) return BORDER_ERROR;
    if (focusedField === fieldName) return BORDER_FOCUS;
    if (hoveredField === fieldName) return BORDER_HOVER;
    return BORDER_DEFAULT;
  };

  const inputStyle = (fieldName: string): React.CSSProperties => ({
    width: '100%',
    height: '48px',
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '1.6',
    color: '#1C2B3A',
    backgroundColor: '#FFFFFF',
    border: `1px solid ${fieldBorderStyle(fieldName)}`,
    borderRadius: '6px',
    padding: '0 16px',
    boxSizing: 'border-box',
    outline: focusedField === fieldName ? `2px solid ${FOCUS_RING_COLOR}` : 'none',
    outlineOffset: '2px',
    transition: 'border-color 100ms ease',
  });

  const fieldError = (fieldName: string) => {
    if (state.status !== 'validation') return null;
    const msgs = state.errors[fieldName];
    if (!msgs || msgs.length === 0) return null;
    return (
      <p
        id={`callback-error-${fieldName}`}
        role="alert"
        style={{
          marginTop: '4px',
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.4',
          color: '#DC2626',
        }}
      >
        {msgs[0]}
      </p>
    );
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '1.4',
    color: '#5A6B7B',
    marginBottom: '4px',
  };

  // Успех — показываем FormSuccess внутри модалки, НЕ закрываем (D-03)
  if (state.status === 'success') {
    return (
      <FormSuccess
        heading="Перезвоним в ближайшее время"
        body="Свяжемся в течение рабочего дня."
      />
    );
  }

  return (
    <form action={action} noValidate>
      {/* Honeypot — визуально скрыт, вне tab-порядка (D-09, T-03-04) */}
      <input
        type="text"
        name="website"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
      />

      {/* Дискриминатор типа обращения: звонок → leadSchemaCallback (D-01, T-03-08) */}
      <input type="hidden" name="formType" value="звонок" />

      {/* sourcePage — pathname страницы-источника (D-07) */}
      <input type="hidden" name="sourcePage" ref={sourcePageRef} defaultValue="/" />

      {/* Поле: Ваше имя */}
      <div style={{ marginBottom: '16px' }}>
        <label htmlFor="callback-field-name" style={labelStyle}>
          Ваше имя
        </label>
        <input
          id="callback-field-name"
          type="text"
          name="name"
          autoComplete="given-name"
          required
          maxLength={100}
          placeholder="Иван Петров"
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          aria-describedby={
            state.status === 'validation' && state.errors['name']
              ? 'callback-error-name'
              : undefined
          }
          style={inputStyle('name')}
          onMouseEnter={() => setHoveredField('name')}
          onMouseLeave={() => setHoveredField(null)}
          onFocus={() => setFocusedField('name')}
          onBlur={() => setFocusedField(null)}
        />
        {fieldError('name')}
      </div>

      {/* Поле: Телефон (свободный ввод без маски, D-08) */}
      <div style={{ marginBottom: '24px' }}>
        <label htmlFor="callback-field-phone" style={labelStyle}>
          Телефон
        </label>
        <input
          id="callback-field-phone"
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          required
          placeholder="+7 (913) 000-00-00"
          value={phoneValue}
          onChange={(e) => setPhoneValue(e.target.value)}
          aria-describedby={
            state.status === 'validation' && state.errors['phone']
              ? 'callback-error-phone'
              : undefined
          }
          style={inputStyle('phone')}
          onMouseEnter={() => setHoveredField('phone')}
          onMouseLeave={() => setHoveredField(null)}
          onFocus={() => setFocusedField('phone')}
          onBlur={() => setFocusedField(null)}
        />
        {fieldError('phone')}
      </div>

      {/* Inline-блок полного сбоя каналов (D-05, T-03-06 — только generic-текст) */}
      {state.status === 'error' && <FormError />}

      {/* Submit — pending: disabled + aria-busy */}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="w-full"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '48px',
          padding: '0 32px',
          borderRadius: '6px',
          fontSize: '16px',
          fontWeight: 700,
          color: '#FFFFFF',
          backgroundColor: pending
            ? BG_SUBMIT_PENDING
            : submitHovered
              ? BG_SUBMIT_HOVER
              : BG_SUBMIT_DEFAULT,
          border: 'none',
          cursor: pending ? 'not-allowed' : 'pointer',
          outline: 'none',
          transition: 'background-color 150ms ease',
          opacity: pending ? 0.6 : 1,
          marginTop: state.status === 'error' ? '16px' : '0',
        }}
        onMouseEnter={() => !pending && setSubmitHovered(true)}
        onMouseLeave={() => setSubmitHovered(false)}
        onFocus={(e) => {
          e.currentTarget.style.outline = `2px solid ${FOCUS_RING_COLOR}`;
          e.currentTarget.style.outlineOffset = '2px';
        }}
        onBlur={(e) => {
          e.currentTarget.style.outline = 'none';
        }}
      >
        {pending ? 'Отправляем...' : 'Заказать звонок'}
      </button>

      {/* Согласие 152-ФЗ под кнопкой, без чекбокса (D-11) */}
      <p
        style={{
          marginTop: '16px',
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: '1.4',
          color: '#5A6B7B',
        }}
      >
        Нажимая «Заказать звонок», вы соглашаетесь с обработкой персональных данных в соответствии
        с{' '}
        <a
          href="/privacy"
          style={{
            color: '#5A6B7B',
            textDecoration: 'underline',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#1C2B3A';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#5A6B7B';
          }}
        >
          Политикой конфиденциальности
        </a>
        .
      </p>
    </form>
  );
}
