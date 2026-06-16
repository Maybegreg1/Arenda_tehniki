'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calculator } from 'lucide-react';
import { EQUIPMENT, formatPrice } from '@/data/equipment';
import { STEEL } from '@/lib/ui/steel';

type BannerData = {
  item: (typeof EQUIPMENT)[number];
  months: number;
};

/**
 * Показывает read-only баннер предзаполнения из калькулятора (D-06).
 *
 * Читает ?equipment= и ?months= из URLSearchParams на клиенте (client-only —
 * нет SSR-доступа к window.location.search).
 * Slug валидируется по датасету EQUIPMENT (T-02-06, T-03-10, T-03-11):
 * используется item.name из датасета, не сырой query-параметр.
 * Невалидный/отсутствующий slug или months → return null (D-06).
 *
 * Также рендерит скрытые поля контекста для Server Action (D-07).
 */
export function CalculatorBanner() {
  const [data, setData] = useState<BannerData | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('equipment');
    const m = Number(params.get('months'));

    const found = EQUIPMENT.find((e) => e.slug === slug) ?? null;
    const validMonths = Number.isInteger(m) && m > 0 ? m : null;

    if (found && validMonths) {
      setData({ item: found, months: validMonths });
    }
  }, []);

  if (!data) return null;

  const { item, months } = data;
  const estimatedCost =
    item.monthlyRateRub != null
      ? `от ${formatPrice(item.monthlyRateRub)} ₽/мес`
      : 'Цена по запросу';

  const priceDisplay =
    item.monthlyRateRub != null
      ? `от ${formatPrice(item.monthlyRateRub)} ₽/мес`
      : 'Цена по запросу';

  return (
    <>
      {/* Скрытые поля контекста калькулятора для Server Action (D-07) */}
      <input type="hidden" name="equipment" value={item.slug} />
      <input type="hidden" name="months" value={String(months)} />
      <input type="hidden" name="estimatedCost" value={estimatedCost} />

      {/* Визуальный баннер */}
      <div
        style={{
          backgroundColor: STEEL.INPUT_BG,
          border: `1px solid ${STEEL.BORDER}`,
          borderLeft: `3px solid ${STEEL.AMBER}`,
          borderRadius: '2px',
          padding: '8px 16px',
          marginBottom: '24px',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calculator size={16} color={STEEL.AMBER} aria-hidden="true" />
            <span
              style={{
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '1.4',
                color: STEEL.FG,
              }}
            >
              Ваш расчёт: {item.name} · {months} мес. · {priceDisplay}
            </span>
          </div>
          <Link
            href="/catalog#calculator"
            aria-label="Изменить параметры расчёта в калькуляторе"
            style={{
              fontSize: '14px',
              fontWeight: 400,
              color: STEEL.MUTED,
              textDecoration: 'underline',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = STEEL.FG;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = STEEL.MUTED;
            }}
          >
            изменить
          </Link>
        </div>
      </div>
    </>
  );
}
