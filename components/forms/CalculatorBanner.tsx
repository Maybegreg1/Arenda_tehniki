'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calculator } from 'lucide-react';
import { EQUIPMENT, formatPrice } from '@/data/equipment';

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
          backgroundColor: '#F4F6F9',
          border: '1px solid #E2E8F0',
          borderLeft: '3px solid #0F2A47',
          borderRadius: '6px',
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
            <Calculator size={16} color="#5A6B7B" aria-hidden="true" />
            <span
              style={{
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '1.4',
                color: '#1C2B3A',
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
              color: '#5A6B7B',
              textDecoration: 'underline',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = '#1C2B3A';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = '#5A6B7B';
            }}
          >
            изменить
          </Link>
        </div>
      </div>
    </>
  );
}
