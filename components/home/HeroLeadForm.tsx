'use client';

import { useActionState, useState } from 'react';
import { Check } from 'lucide-react';
import { submitLead } from '@/app/actions/submitLead';
import { STEEL } from '@/lib/ui/steel';

/**
 * Компактная форма-заявка в Hero (стилистика из дизайн-хэндофа «СибКран»).
 *
 * Подключена к НАШЕМУ бэкенду через тот же submitLead (useActionState, React 19):
 * honeypot `website`, formType='заявка', zod-валидация (name ≥2, телефон +7).
 * Выбор техники кладём в `comment` («Интересует: …»), т.к. серверное поле
 * `equipment` ожидает slug каталога, а не подпись.
 */

const EQUIPMENT_OPTIONS = [
  'Гусеничный кран',
  'Буровая установка',
  'Экскаватор / бульдозер',
  'Другое / не определился',
] as const;

const INPUT_BASE: React.CSSProperties = {
  width: '100%',
  padding: '13px 14px',
  background: STEEL.BG,
  color: STEEL.FG,
  border: `1px solid ${STEEL.BORDER}`,
  borderRadius: '10px',
  fontSize: '1rem',
  transition: 'border-color .2s, box-shadow .2s',
  outline: 'none',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-plex-mono), monospace',
  fontSize: '0.7rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: STEEL.MUTED,
  marginBottom: '7px',
};

export function HeroLeadForm() {
  const [state, action, pending] = useActionState(submitLead, { status: 'idle' });
  const [eq, setEq] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  const errors = state.status === 'validation' ? state.errors : undefined;

  const inputStyle = (field: string, hasError: boolean): React.CSSProperties => ({
    ...INPUT_BASE,
    borderColor: hasError ? STEEL.ERR_FG : focused === field ? STEEL.AMBER : STEEL.BORDER,
    boxShadow:
      focused === field
        ? `0 0 0 3px rgba(245,166,35,.14)`
        : hasError
          ? `0 0 0 3px rgba(229,86,75,.14)`
          : 'none',
  });

  const fieldError = (field: string) => {
    const msg = errors?.[field]?.[0];
    if (!msg) return null;
    return (
      <p
        role="alert"
        style={{
          color: '#F08A82',
          fontSize: '0.78rem',
          marginTop: '6px',
          fontFamily: 'var(--font-plex-mono), monospace',
        }}
      >
        {msg}
      </p>
    );
  };

  if (state.status === 'success') {
    return (
      <div
        className="relative p-7 sm:p-8"
        style={{
          background: 'linear-gradient(180deg,#22252d,#1c1f26)',
          border: `1px solid ${STEEL.BORDER}`,
          borderRadius: '18px',
          boxShadow: '0 1px 0 rgba(255,255,255,.03) inset, 0 20px 50px -25px rgba(0,0,0,.7)',
        }}
      >
        <div className="rise-in text-center" style={{ padding: '24px 6px' }}>
          <div
            className="mx-auto mb-[18px] grid place-items-center"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              background: 'rgba(245,166,35,.14)',
              border: `1px solid ${STEEL.AMBER}`,
              color: STEEL.AMBER,
            }}
          >
            <Check size={26} strokeWidth={2.4} />
          </div>
          <h3 className="text-[1.25rem] font-extrabold" style={{ color: STEEL.FG }}>
            Заявка принята
          </h3>
          <p className="mt-2 text-[0.95rem]" style={{ color: STEEL.MUTED }}>
            Свяжемся с вами в течение рабочего дня по оставленному номеру.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      action={action}
      noValidate
      className="relative p-7 sm:p-[30px]"
      style={{
        background: 'linear-gradient(180deg,#22252d,#1c1f26)',
        border: `1px solid ${STEEL.BORDER}`,
        borderRadius: '18px',
        boxShadow: '0 1px 0 rgba(255,255,255,.03) inset, 0 20px 50px -25px rgba(0,0,0,.7)',
      }}
    >
      {/* Верхняя янтарная линия-акцент */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: '30px',
          right: '30px',
          height: '1px',
          background: 'linear-gradient(90deg,transparent,rgba(245,166,35,.5),transparent)',
        }}
      />

      {/* Honeypot — визуально скрыт, вне tab-порядка */}
      <input type="text" name="website" className="sr-only" tabIndex={-1} aria-hidden="true" autoComplete="off" />
      <input type="hidden" name="formType" value="заявка" />
      <input type="hidden" name="sourcePage" value="/" />
      <input type="hidden" name="comment" value={eq ? `Интересует: ${eq}` : ''} />

      <h3 className="text-[1.3rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
        Запрос техники
      </h3>
      <p className="mt-1.5 mb-[22px] text-[0.9rem]" style={{ color: STEEL.MUTED }}>
        Подберём машину и посчитаем стоимость в течение рабочего дня.
      </p>

      <div className="mb-3.5">
        <label htmlFor="hero-name" style={LABEL_STYLE}>
          Имя
        </label>
        <input
          id="hero-name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Как к вам обращаться"
          style={inputStyle('name', Boolean(errors?.name))}
          onFocus={() => setFocused('name')}
          onBlur={() => setFocused(null)}
        />
        {fieldError('name')}
      </div>

      <div className="mb-3.5">
        <label htmlFor="hero-phone" style={LABEL_STYLE}>
          Телефон
        </label>
        <input
          id="hero-phone"
          type="tel"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+7 ___ ___-__-__"
          style={inputStyle('phone', Boolean(errors?.phone))}
          onFocus={() => setFocused('phone')}
          onBlur={() => setFocused(null)}
        />
        {fieldError('phone')}
      </div>

      <div className="mb-3.5">
        <label htmlFor="hero-eq" style={LABEL_STYLE}>
          Техника
        </label>
        <select
          id="hero-eq"
          value={eq}
          onChange={(e) => setEq(e.target.value)}
          onFocus={() => setFocused('eq')}
          onBlur={() => setFocused(null)}
          style={{
            ...inputStyle('eq', false),
            appearance: 'none',
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23A4A8B0' stroke-width='1.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 14px center',
            paddingRight: '36px',
          }}
        >
          <option value="">Выберите тип</option>
          {EQUIPMENT_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {state.status === 'error' && (
        <p
          role="alert"
          className="mb-3 text-[0.82rem]"
          style={{ color: '#F08A82', fontFamily: 'var(--font-plex-mono), monospace' }}
        >
          Не удалось отправить. Позвоните нам — примем заявку по телефону.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2.5 text-[0.98rem] font-bold"
        style={{
          marginTop: '6px',
          background: pending ? STEEL.FAINT : STEEL.AMBER,
          color: STEEL.AMBER_INK,
          borderRadius: '11px',
          boxShadow: pending ? 'none' : '0 8px 24px -8px rgba(245,166,35,.5)',
          cursor: pending ? 'not-allowed' : 'pointer',
          opacity: pending ? 0.7 : 1,
          outline: `2px solid ${STEEL.AMBER}`,
          outlineOffset: '2px',
          transition: 'background .2s, box-shadow .2s',
        }}
      >
        {pending ? 'Отправляем…' : 'Получить расчёт'}
      </button>

      <p
        className="mt-3.5 text-center text-[0.7rem] leading-[1.5]"
        style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
      >
        Нажимая кнопку, вы соглашаетесь с{' '}
        <a href="/privacy" style={{ color: STEEL.MUTED, textDecoration: 'underline', textUnderlineOffset: '2px' }}>
          политикой обработки данных
        </a>{' '}
        (152-ФЗ)
      </p>
    </form>
  );
}
