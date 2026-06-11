'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { submitLead } from '@/app/actions/submitLead';
import { CalculatorBanner } from '@/components/forms/CalculatorBanner';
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

/**
 * Полная форма заявки (LEAD-01, D-01).
 *
 * 'use client' — подключена к submitLead через useActionState (React 19).
 * Защита: honeypot name="website" sr-only tabIndex={-1} aria-hidden (D-09, T-03-04).
 * Контекст калькулятора передаётся скрытыми полями через CalculatorBanner (D-06, D-07).
 * Поле телефона — свободный ввод без маски (D-08, нормализация на сервере).
 * НЕТ поля «оператора» — при необходимости клиент пишет в комментарии (D-10).
 * Согласие 152-ФЗ под кнопкой — ссылка на /privacy, без чекбокса (D-11).
 */
export function LeadForm() {
  const [state, action, pending] = useActionState(submitLead, { status: 'idle' });
  const sourcePageRef = useRef<HTMLInputElement>(null);
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitHovered, setSubmitHovered] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [commentValue, setCommentValue] = useState('');

  // D-07: sourcePage — страница-источник заявки (client-side pathname)
  useEffect(() => {
    if (sourcePageRef.current) {
      sourcePageRef.current.value = document.location.pathname;
    }
  }, []);

  // Сброс в idle для «Отправить ещё одну заявку»
  const [localSuccess, setLocalSuccess] = useState(false);

  useEffect(() => {
    if (state.status === 'success') {
      setLocalSuccess(true);
    }
  }, [state.status]);

  // Получение стиля border для поля
  const fieldBorderStyle = (fieldName: string) => {
    const hasError =
      state.status === 'validation' &&
      state.errors[fieldName] &&
      state.errors[fieldName].length > 0;
    if (hasError) return BORDER_ERROR;
    if (focusedField === fieldName) return BORDER_FOCUS;
    if (hoveredField === fieldName) return BORDER_HOVER;
    return BORDER_DEFAULT;
  };

  // Стиль инпута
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

  // Общий validation-error под полем
  const fieldError = (fieldName: string) => {
    if (state.status !== 'validation') return null;
    const msgs = state.errors[fieldName];
    if (!msgs || msgs.length === 0) return null;
    return (
      <p
        id={`error-${fieldName}`}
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

  // Стиль лейбла
  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '1.4',
    color: '#5A6B7B',
    marginBottom: '4px',
  };

  // Если успех — показываем FormSuccess (заменяет форму, D-03)
  if (localSuccess) {
    return (
      <FormSuccess
        heading="Заявка принята"
        body="Свяжемся в течение рабочего дня."
        onReset={() => setLocalSuccess(false)}
      />
    );
  }

  return (
    <form action={action} noValidate>
      {/* CalculatorBanner: визуальный баннер + скрытые поля equipment/months/estimatedCost (D-06, D-07) */}
      <CalculatorBanner />

      {/* Honeypot — визуально скрыт, вне tab-порядка (D-09, T-03-04) */}
      <input
        type="text"
        name="website"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
      />

      {/* Дискриминатор типа обращения (D-01) */}
      <input type="hidden" name="formType" value="заявка" />

      {/* sourcePage — pathname страницы-источника (D-07, UI-SPEC §Source Page Tracking) */}
      <input type="hidden" name="sourcePage" ref={sourcePageRef} defaultValue="/" />

      {/* ─── Поля имя + телефон (desktop: 2 колонки, mobile: 1 колонка) ─── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
        className="sm:grid-cols-2"
      >
        {/* Поле: Ваше имя */}
        <div>
          <label htmlFor="field-name" style={labelStyle}>
            Ваше имя
          </label>
          <input
            id="field-name"
            type="text"
            name="name"
            autoComplete="given-name"
            required
            maxLength={100}
            placeholder="Иван Петров"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            aria-describedby={
              state.status === 'validation' && state.errors['name'] ? 'error-name' : undefined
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
        <div>
          <label htmlFor="field-phone" style={labelStyle}>
            Телефон
          </label>
          <input
            id="field-phone"
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            required
            placeholder="+7 (913) 000-00-00"
            value={phoneValue}
            onChange={(e) => setPhoneValue(e.target.value)}
            aria-describedby={
              state.status === 'validation' && state.errors['phone'] ? 'error-phone' : undefined
            }
            style={inputStyle('phone')}
            onMouseEnter={() => setHoveredField('phone')}
            onMouseLeave={() => setHoveredField(null)}
            onFocus={() => setFocusedField('phone')}
            onBlur={() => setFocusedField(null)}
          />
          {fieldError('phone')}
        </div>
      </div>

      {/* Поле: Комментарий (опциональный, D-10 — НЕТ поля «оператора») */}
      <div style={{ marginBottom: '24px' }}>
        <label htmlFor="field-comment" style={labelStyle}>
          Комментарий
        </label>
        <textarea
          id="field-comment"
          name="comment"
          rows={4}
          maxLength={500}
          placeholder="Опишите задачу: тип работ, объём, сроки — чтобы мы могли подготовиться к разговору"
          value={commentValue}
          onChange={(e) => setCommentValue(e.target.value)}
          aria-describedby={
            state.status === 'validation' && state.errors['comment'] ? 'error-comment' : undefined
          }
          style={{
            ...inputStyle('comment'),
            height: 'auto',
            minHeight: '96px',
            padding: '12px 16px',
            resize: 'vertical',
          }}
          onMouseEnter={() => setHoveredField('comment')}
          onMouseLeave={() => setHoveredField(null)}
          onFocus={() => setFocusedField('comment')}
          onBlur={() => setFocusedField(null)}
        />
        {fieldError('comment')}
      </div>

      {/* Inline-блок полного сбоя каналов (D-05) — над кнопкой, форма остаётся */}
      {state.status === 'error' && <FormError />}

      {/* Submit — pending: disabled + aria-busy + цвет #8899AA */}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="w-full sm:w-auto"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '48px',
          minWidth: '160px',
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
          outline: '2px solid #F26522',
          outlineOffset: '2px',
          transition: 'background-color 150ms ease',
          marginTop: '0',
          opacity: pending ? 0.6 : 1,
        }}
        onMouseEnter={() => !pending && setSubmitHovered(true)}
        onMouseLeave={() => setSubmitHovered(false)}
      >
        {pending ? 'Отправляем...' : 'Отправить заявку'}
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
        Нажимая «Отправить заявку», вы соглашаетесь с обработкой персональных данных в соответствии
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
