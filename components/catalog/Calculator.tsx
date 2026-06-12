'use client';

/**
 * Calculator — клиентский калькулятор ориентировочной стоимости аренды (Phase 2 redesign).
 *
 * Тёмная «приборная панель» (navy) — визуальный центр страницы каталога.
 * Слева: выбор техники + срок (слайдер + степпер). Справа: крупное табло результата + CTA.
 *
 * Логика (D-03/D-06): ставка_единицы × месяцы, линейно. URL CTA (CALC-02/D-02):
 * /?equipment={slug}&months={N}#request — buildRequestHref, query до фрагмента (CR-01).
 *
 * Безопасность (T-02-08/T-02-09):
 *   - selectedSlug всегда из <select>-опций (замкнутое множество slugs из EQUIPMENT)
 *   - months клампится к целому в [MIN_MONTHS, MAX_MONTHS] до построения href
 *
 * Цвета — hardcoded hex (Tailwind v4 caveat). Оранжевый #F26522 только в CTA и акцентах.
 */

import { useState } from 'react';
import { EQUIPMENT, formatPrice, buildRequestHref } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { STEEL } from '@/lib/ui/steel';

// Именованные const для границ срока — нет магических чисел в JSX (coding-style).
const MIN_MONTHS = 1;
const MAX_MONTHS = 12;

// Hardcoded hex — Tailwind v4 caveat. Палитра тёмной панели «steel + hi-vis».
const INPUT_BG = STEEL.INPUT_BG;
const INPUT_BORDER = STEEL.BORDER;
const BORDER_FOCUS = STEEL.AMBER;
const BORDER_HOVER = STEEL.FAINT;

function monthWord(n: number): string {
  if (n === 1) return 'месяц';
  if (n >= 2 && n <= 4) return 'месяца';
  return 'месяцев';
}

/** Клампирует значение к целому числу в [MIN_MONTHS, MAX_MONTHS]. */
function clampMonths(value: number | string): number {
  const n = Math.round(Number(value));
  if (!isFinite(n)) return MIN_MONTHS;
  return Math.max(MIN_MONTHS, Math.min(MAX_MONTHS, n));
}

export function Calculator() {
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [months, setMonths] = useState<number>(MIN_MONTHS);

  const selectedItem = EQUIPMENT.find((e) => e.slug === selectedSlug) ?? null;
  const total =
    selectedItem && selectedItem.monthlyRateRub != null
      ? selectedItem.monthlyRateRub * months
      : null;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => setMonths(clampMonths(e.target.value));
  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => setMonths(clampMonths(e.target.value));
  const handleDecrement = () => setMonths((m) => Math.max(MIN_MONTHS, m - 1));
  const handleIncrement = () => setMonths((m) => Math.min(MAX_MONTHS, m + 1));

  const ctaHref = selectedSlug !== '' ? buildRequestHref(selectedSlug, months) : undefined;

  return (
    <section
      id="calculator"
      className="scroll-anchor relative overflow-hidden"
      style={{ background: STEEL.SECONDARY, border: `1px solid ${STEEL.BORDER}` }}
      aria-label="Калькулятор стоимости аренды"
    >
      {/* Технический фон */}
      <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      <div className="relative p-6 md:p-10">
        {/* Шапка */}
        <div className="mb-8">
          <span className="font-display inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: STEEL.AMBER }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STEEL.AMBER }} aria-hidden="true" />
            Онлайн-калькулятор
          </span>
          <h2 className="font-display text-[clamp(26px,4vw,38px)] font-bold leading-[1.05] text-white mt-3 text-balance">
            Рассчитайте ориентировочную стоимость аренды
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(300px,380px)] lg:gap-10">
          {/* ---------- Колонка управления ---------- */}
          <div>
            {/* Выбор техники */}
            <div className="mb-8">
              <label htmlFor="calc-equipment" className="block text-[13px] font-medium mb-2.5" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Единица техники
              </label>
              <SelectEquipment id="calc-equipment" value={selectedSlug} onChange={setSelectedSlug} />
            </div>

            {/* Срок аренды */}
            <div>
              <div className="flex items-end justify-between mb-3">
                <label htmlFor="calc-months-slider" className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  Срок аренды
                </label>
                <span className="font-display text-[20px] font-semibold leading-none text-white tnum">
                  {months}&nbsp;<span className="text-[14px] font-normal" style={{ color: 'rgba(255,255,255,0.6)' }}>{monthWord(months)}</span>
                </span>
              </div>

              <input
                type="range"
                id="calc-months-slider"
                className="slider-orange w-full"
                min={MIN_MONTHS}
                max={MAX_MONTHS}
                step={1}
                value={months}
                onChange={handleSliderChange}
                aria-label="Срок аренды в месяцах"
                aria-valuemin={MIN_MONTHS}
                aria-valuemax={MAX_MONTHS}
                aria-valuenow={months}
                aria-valuetext={`${months} ${monthWord(months)}`}
              />

              <div className="flex items-center justify-between mt-2">
                <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>1 мес.</span>
                <div className="flex items-center gap-2">
                  <StepperButton label="−" ariaLabel="Уменьшить срок" disabled={months <= MIN_MONTHS} onClick={handleDecrement} />
                  <input
                    type="number"
                    id="calc-months-number"
                    min={MIN_MONTHS}
                    max={MAX_MONTHS}
                    value={months}
                    onChange={handleNumberInput}
                    className="text-center rounded-[6px] text-[16px] font-display font-semibold tnum"
                    style={{
                      width: '60px',
                      height: '40px',
                      background: INPUT_BG,
                      border: `1px solid ${INPUT_BORDER}`,
                      color: '#FFFFFF',
                      outline: 'none',
                    }}
                    aria-label="Срок аренды в месяцах (ввод числом)"
                    onFocus={(e) => {
                      e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
                      e.currentTarget.style.outlineOffset = '2px';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.outline = 'none';
                      setMonths(clampMonths(e.target.value));
                    }}
                  />
                  <StepperButton label="+" ariaLabel="Увеличить срок" disabled={months >= MAX_MONTHS} onClick={handleIncrement} />
                </div>
                <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>12 мес.</span>
              </div>
            </div>
          </div>

          {/* ---------- Табло результата ---------- */}
          <div
            className="flex flex-col p-6"
            style={{ background: STEEL.BG, border: `1px solid ${STEEL.BORDER}` }}
            aria-live="polite"
            aria-label={
              total !== null
                ? `Расчётная стоимость: ${formatPrice(total)} рублей`
                : selectedItem && selectedItem.monthlyRateRub === null
                ? 'Цена по запросу'
                : 'Выберите технику для расчёта'
            }
          >
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] mb-2" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Ориентировочная стоимость
            </p>

            {total !== null ? (
              <>
                <p className="font-display font-bold leading-[0.95] text-white tnum text-[clamp(38px,7vw,56px)]">
                  {formatPrice(total)}<span style={{ color: STEEL.AMBER }}>&nbsp;₽</span>
                </p>
                <p className="text-[13px] mt-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  {months} {monthWord(months)} × {formatPrice(selectedItem!.monthlyRateRub!)} ₽/мес
                </p>
              </>
            ) : selectedItem && selectedItem.monthlyRateRub === null ? (
              <p className="font-display text-[26px] font-semibold leading-tight text-white">Цена по запросу</p>
            ) : (
              <>
                <p className="font-display font-bold leading-[0.95] tnum text-[clamp(38px,7vw,56px)]" style={{ color: 'rgba(255,255,255,0.28)' }}>
                  —&nbsp;₽
                </p>
                <p className="text-[13px] mt-2" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  Выберите технику, чтобы увидеть расчёт
                </p>
              </>
            )}

            <span className="my-5 h-px w-full" style={{ background: STEEL.BORDER }} aria-hidden="true" />

            {ctaHref !== undefined ? (
              <ButtonPrimary href={ctaHref} className="w-full">
                Получить точную смету
              </ButtonPrimary>
            ) : (
              <>
                <button
                  type="button"
                  aria-disabled="true"
                  aria-describedby="calc-cta-hint"
                  onClick={(e) => e.preventDefault()}
                  className="font-display uppercase tracking-wide w-full h-12 md:h-[52px] px-8 text-[15px] font-semibold inline-flex items-center justify-center"
                  style={{
                    background: STEEL.STEEL,
                    // WCAG 1.4.3: muted text on steel clears 4.5:1; stays focusable (no tabIndex=-1).
                    color: STEEL.MUTED,
                    cursor: 'not-allowed',
                    border: `1px solid ${STEEL.BORDER}`,
                  }}
                >
                  Получить точную смету
                </button>
                <span id="calc-cta-hint" className="sr-only">
                  Выберите единицу техники, чтобы рассчитать стоимость
                </span>
              </>
            )}

            <p className="text-[12px] leading-[1.5] mt-3" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Ориентировочная цена. Точная смета — после звонка менеджера. Аренда от&nbsp;1&nbsp;месяца.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Вспомогательные sub-компоненты (не экспортируются)
// ---------------------------------------------------------------------------

/** Нативный <select> для выбора единицы техники (тёмный вариант). */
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
      className="w-full rounded-[8px] text-[15px] cursor-pointer"
      style={{
        height: '52px',
        padding: '0 16px',
        background: INPUT_BG,
        border: `1px solid ${INPUT_BORDER}`,
        color: '#FFFFFF',
        outline: 'none',
        transition: 'border-color 120ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = BORDER_HOVER;
      }}
      onMouseLeave={(e) => {
        if (document.activeElement !== e.currentTarget) e.currentTarget.style.borderColor = INPUT_BORDER;
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = `2px solid ${BORDER_FOCUS}`;
        e.currentTarget.style.outlineOffset = '2px';
      }}
      onBlur={(e) => {
        e.currentTarget.style.outline = 'none';
        e.currentTarget.style.borderColor = INPUT_BORDER;
      }}
    >
      <option value="" disabled>
        — Выберите единицу техники —
      </option>
      {EQUIPMENT.map((item) => (
        <option key={item.slug} value={item.slug}>
          {item.name} — {item.keySpec}
        </option>
      ))}
    </select>
  );
}

/** Кнопка степпера «−» / «+» (тёмный вариант). */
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
      className="flex items-center justify-center rounded-[6px] text-[20px] font-semibold leading-none select-none"
      style={{
        width: '40px',
        height: '40px',
        background: disabled ? '#101216' : INPUT_BG,
        border: `1px solid ${INPUT_BORDER}`,
        color: disabled ? 'rgba(255,255,255,0.25)' : '#FFFFFF',
        cursor: disabled ? 'not-allowed' : 'pointer',
        outline: 'none',
        transition: 'background-color 120ms ease, border-color 120ms ease',
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.borderColor = BORDER_HOVER;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.borderColor = INPUT_BORDER;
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
