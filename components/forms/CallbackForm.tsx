'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { submitLead } from '@/app/actions/submitLead';
import { FormSuccess } from '@/components/forms/FormSuccess';
import { FormError } from '@/components/forms/FormError';
import { STEEL } from '@/lib/ui/steel';

// ── Цветовые константы (Tailwind v4 caveat). Тёмная тема «steel + hi-vis». ──
const BORDER_DEFAULT = STEEL.BORDER;
const BORDER_HOVER = STEEL.FAINT;
const BORDER_FOCUS = STEEL.AMBER;
const BORDER_ERROR = STEEL.ERR_FG;
const FOCUS_RING_COLOR = STEEL.AMBER;

const BG_SUBMIT_DEFAULT = STEEL.AMBER;
const BG_SUBMIT_HOVER = STEEL.AMBER_HOVER;
const BG_SUBMIT_PENDING = STEEL.FAINT;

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
    color: STEEL.FG,
    backgroundColor: STEEL.INPUT_BG,
    border: `1px solid ${fieldBorderStyle(fieldName)}`,
    borderRadius: '2px',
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
          color: STEEL.ERR_FG,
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
    color: STEEL.MUTED,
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
          borderRadius: '2px',
          fontSize: '15px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: STEEL.AMBER_INK,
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
          color: STEEL.MUTED,
        }}
      >
        Нажимая «Заказать звонок», вы соглашаетесь с обработкой персональных данных в соответствии
        с{' '}
        <a
          href="/privacy"
          style={{
            color: STEEL.MUTED,
            textDecoration: 'underline',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = STEEL.FG;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = STEEL.MUTED;
          }}
        >
          Политикой конфиденциальности
        </a>
        .
      </p>
    </form>
  );
}
