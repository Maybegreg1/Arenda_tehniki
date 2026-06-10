'use client';

/**
 * Calculator — клиентский калькулятор ориентировочной стоимости аренды.
 *
 * Client component (требует useState для интерактивности).
 * Используется на /catalog — отдельная секция под группами карточек.
 *
 * Логика (D-03/D-06): ставка_единицы × месяцы, линейно, БЕЗ тоггла оператора (D-04).
 * URL CTA (CALC-02/D-02): /#request?equipment={slug}&months={N}.
 *
 * Безопасность (T-02-08/T-02-09):
 *   - selectedSlug всегда из <select>-опций (замкнутое множество slugs из EQUIPMENT)
 *   - months клампится к целому в [MIN_MONTHS, MAX_MONTHS] до построения href
 *
 * Цвета — hardcoded hex (Tailwind v4 caveat).
 * Оранжевый #F26522 только в ButtonPrimary CTA (UI-SPEC §Accent Color Reservation).
 */

import { useState } from 'react';
import { EQUIPMENT, formatPrice } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

// Именованные const для границ срока — нет магических чисел в JSX (coding-style).
const MIN_MONTHS = 1;
const MAX_MONTHS = 12;

// Hardcoded hex — Tailwind v4 caveat.
const BORDER_DEFAULT = '#B0BEC5';
const BORDER_FOCUS = '#F26522';
const BORDER_HOVER = '#0F2A47';

/**
 * Клампирует значение к целому числу в [MIN_MONTHS, MAX_MONTHS].
 * Нечисловой/дробный ввод приводится к MIN_MONTHS.
 */
function clampMonths(value: number | string): number {
  const n = Math.round(Number(value));
  if (!isFinite(n)) return MIN_MONTHS;
  return Math.max(MIN_MONTHS, Math.min(MAX_MONTHS, n));
}

export function Calculator() {
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [months, setMonths] = useState<number>(MIN_MONTHS);

  // Производные значения — без useState, вычисляются при каждом рендере.
  const selectedItem = EQUIPMENT.find((e) => e.slug === selectedSlug) ?? null;
  const total =
    selectedItem && selectedItem.monthlyRateRub != null
      ? selectedItem.monthlyRateRub * months
      : null;

  // Handlers — обновляют state после клампинга.
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMonths(clampMonths(e.target.value));
  };

  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMonths(clampMonths(e.target.value));
  };

  const handleDecrement = () => {
    setMonths((m) => Math.max(MIN_MONTHS, m - 1));
  };

  const handleIncrement = () => {
    setMonths((m) => Math.min(MAX_MONTHS, m + 1));
  };

  // CTA href — строится только при выбранной единице.
  const ctaHref =
    selectedSlug !== ''
      ? `/#request?equipment=${selectedSlug}&months=${months}`
      : undefined;

  return (
    <section
      className="max-w-[800px] mx-auto rounded-[6px]"
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        padding: 'clamp(24px, 4vw, 32px)',
        marginTop: '64px',
      }}
      aria-label="Калькулятор стоимости аренды"
    >
      {/* Заголовок: 24px/700/#0F2A47 */}
      <h2
        className="text-[24px] font-bold leading-[1.25] mb-6"
        style={{ color: '#0F2A47' }}
      >
        Рассчитайте ориентировочную стоимость аренды
      </h2>

      {/* ---- Селектор единицы техники ---- */}
      <div className="mb-6">
        <label
          htmlFor="calc-equipment"
          className="block text-[14px] leading-[1.4] mb-2"
          style={{ color: '#1C2B3A' }}
        >
          Выберите технику
        </label>
        <SelectEquipment
          id="calc-equipment"
          value={selectedSlug}
          onChange={(v) => setSelectedSlug(v)}
        />
      </div>

      {/* ---- Срок аренды: слайдер + степпер ---- */}
      <div className="mb-8">
        {/* Метка-строка: «Срок аренды» (left) + «N мес.» (right) */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[14px] leading-[1.4]" style={{ color: '#1C2B3A' }}>
            Срок аренды
          </span>
          <span className="text-[14px] font-bold leading-[1.4]" style={{ color: '#1C2B3A' }}>
            {months} мес.
          </span>
        </div>

        {/* Range-слайдер */}
        <input
          type="range"
          id="calc-months-slider"
          min={MIN_MONTHS}
          max={MAX_MONTHS}
          step={1}
          value={months}
          onChange={handleSliderChange}
          className="w-full mb-2"
          aria-label="Срок аренды в месяцах"
          aria-valuemin={MIN_MONTHS}
          aria-valuemax={MAX_MONTHS}
          aria-valuenow={months}
          aria-valuetext={`${months} ${months === 1 ? 'месяц' : months < 5 ? 'месяца' : 'месяцев'}`}
          style={{ accentColor: '#0F2A47' }}
        />

        {/* Степпер-фолбэк: «−» + number input + «+» */}
        <div className="flex items-center justify-end gap-2 mt-2">
          <StepperButton
            label="−"
            ariaLabel="Уменьшить срок"
            disabled={months <= MIN_MONTHS}
            onClick={handleDecrement}
          />
          <input
            type="number"
            id="calc-months-number"
            min={MIN_MONTHS}
            max={MAX_MONTHS}
            value={months}
            onChange={handleNumberInput}
            className="text-center rounded-[6px] text-[16px]"
            style={{
              width: '56px',
              height: '40px',
              border: `1px solid ${BORDER_DEFAULT}`,
              color: '#1C2B3A',
              outline: 'none',
            }}
            aria-label="Срок аренды в месяцах (ввод числом)"
            onFocus={(e) => {
              e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
              e.currentTarget.style.outlineOffset = '2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
              // Нормализуем ввод при потере фокуса.
              setMonths(clampMonths(e.target.value));
            }}
          />
          <StepperButton
            label="+"
            ariaLabel="Увеличить срок"
            disabled={months >= MAX_MONTHS}
            onClick={handleIncrement}
          />
        </div>
      </div>

      {/* ---- Результат ---- */}
      <div
        className="rounded-[6px] mb-6"
        style={{ background: '#F4F6F9', padding: '24px' }}
        aria-live="polite"
        aria-label={
          total !== null
            ? `Расчётная стоимость: ${formatPrice(total)} рублей`
            : selectedItem && selectedItem.monthlyRateRub === null
            ? 'Цена по запросу'
            : 'Выберите технику для расчёта'
        }
      >
        {/* Метка результата */}
        <p className="text-[14px] leading-[1.4] mb-1" style={{ color: '#5A6B7B' }}>
          Ориентировочная стоимость
        </p>

        {/* Значение результата */}
        {total !== null ? (
          <>
            <p className="text-[32px] font-bold leading-[1.1] mb-1" style={{ color: '#0F2A47' }}>
              {formatPrice(total)}&nbsp;₽
            </p>
            {/* Calc-note: «За N мес. × rate ₽/мес» */}
            <p className="text-[14px] leading-[1.4]" style={{ color: '#5A6B7B' }}>
              За {months} мес. × {formatPrice(selectedItem!.monthlyRateRub!)} ₽/мес
            </p>
          </>
        ) : selectedItem && selectedItem.monthlyRateRub === null ? (
          /* Единица выбрана, но ставка null */
          <p className="text-[16px] leading-[1.6]" style={{ color: '#5A6B7B' }}>
            Цена по запросу
          </p>
        ) : (
          /* Ничего не выбрано — дефолтный плейсхолдер */
          <>
            <p className="text-[32px] font-bold leading-[1.1] mb-1" style={{ color: '#8899AA' }}>
              — ₽
            </p>
            <p className="text-[14px] leading-[1.4]" style={{ color: '#5A6B7B' }}>
              Выберите технику, чтобы увидеть расчёт
            </p>
          </>
        )}

        {/* Дисклеймер и trust-строка — всегда видимы */}
        <p className="text-[14px] leading-[1.4] mt-3" style={{ color: '#5A6B7B' }}>
          Ориентировочная цена, для детального расчёта свяжитесь с нами
        </p>
        <p className="text-[14px] leading-[1.4] mt-1" style={{ color: '#5A6B7B' }}>
          оператор включён · мин. 1 мес
        </p>
      </div>

      {/* ---- CTA ---- */}
      {ctaHref !== undefined ? (
        <ButtonPrimary href={ctaHref} className="w-full md:w-auto md:min-w-[200px]">
          Получить расчёт
        </ButtonPrimary>
      ) : (
        /* Disabled state — задизейбленная кнопка без href (UI-SPEC §Calculator CTA).
           Стили совпадают с ButtonPrimary, но фон серый #8899AA (нет оранжевого).
           aria-disabled="true" т.к. реальный disabled убирает элемент из tab order. */
        <button
          type="button"
          aria-disabled="true"
          tabIndex={-1}
          className="w-full md:w-auto h-12 md:h-[52px] md:min-w-[200px] px-8 rounded-[6px] text-[16px] font-bold text-white inline-flex items-center justify-center"
          style={{
            backgroundColor: '#8899AA',
            cursor: 'not-allowed',
            opacity: 0.6,
            outline: '2px solid #8899AA',
            outlineOffset: '2px',
            pointerEvents: 'none',
          }}
        >
          Получить расчёт
        </button>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Вспомогательные sub-компоненты (не экспортируются)
// ---------------------------------------------------------------------------

/** Нативный <select> для выбора единицы техники. */
function SelectEquipment({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (slug: string) => void;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Выберите единицу техники для расчёта"
      className="w-full rounded-[6px] text-[16px]"
      style={{
        height: '48px',
        padding: '0 16px',
        border: `1px solid ${BORDER_DEFAULT}`,
        background: '#FFFFFF',
        color: '#1C2B3A',
        outline: 'none',
        transition: 'border-color 100ms ease',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = BORDER_HOVER;
      }}
      onMouseLeave={(e) => {
        // Если сейчас в фокусе — оставляем focus-ring.
        if (document.activeElement !== e.currentTarget) {
          e.currentTarget.style.borderColor = BORDER_DEFAULT;
        }
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
        e.currentTarget.style.outlineOffset = '2px';
        e.currentTarget.style.borderColor = BORDER_DEFAULT;
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = 'none';
        e.currentTarget.style.borderColor = BORDER_DEFAULT;
      }}
    >
      {/* Дефолтная disabled-опция */}
      <option value="" disabled>
        — Выберите единицу техники —
      </option>
      {/* Опции из датасета */}
      {EQUIPMENT.map((item) => (
        <option key={item.slug} value={item.slug}>
          {item.name} — {item.keySpec}
        </option>
      ))}
    </select>
  );
}

/** Кнопка степпера «−» / «+». */
function StepperButton({
  label,
  ariaLabel,
  disabled,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className="flex items-center justify-center rounded-[6px] text-[16px] font-bold select-none"
      style={{
        width: '40px',
        height: '40px',
        border: `1px solid ${disabled ? '#E2E8F0' : BORDER_DEFAULT}`,
        background: disabled ? '#F4F6F9' : '#FFFFFF',
        color: disabled ? '#8899AA' : '#1C2B3A',
        cursor: disabled ? 'not-allowed' : 'pointer',
        outline: 'none',
        transition: 'background-color 100ms ease',
        // Увеличиваем hit-area до ≥44px через padding (WCAG 2.5.5).
        padding: '2px',
      }}
      onFocus={(e) => {
        if (!disabled) {
          e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
          e.currentTarget.style.outlineOffset = '2px';
        }
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = 'none';
      }}
    >
      {label}
    </button>
  );
}
