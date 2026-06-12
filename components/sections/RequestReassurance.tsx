import { CheckCircle2 } from 'lucide-react';

/**
 * RequestReassurance — компактный реассюранс для правой колонки секции #request (D-21).
 * Server Component. Без «use client».
 *
 * Белый текст на тёмно-синем фоне (#0F2A47 — фон родительской секции).
 * Оранжевый (#F26522) зарезервирован для CTA — здесь не используется.
 * Копирайт согласован с Advantages.tsx (без повторения дословно, кратко).
 *
 * Копирайт: рабочая версия, ждёт валидации заказчика перед Phase 5 (D-22a).
 */

// TODO(D-22a): копирайт ниже — рабочий черновик, заказчик валидирует перед Phase 5.
const REASSURANCE_ITEMS = [
  'Более 30 лет в строительстве',
  'Вся техника в собственности — нет посредников',
  'Замена при поломке: объект не останавливается',
  'Без залога, чёткие условия предоплаты',
  'Перезвоним в течение рабочего дня',
] as const;

export function RequestReassurance() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        paddingTop: '8px',
      }}
    >
      {/* Метка блока */}
      <p
        style={{
          fontSize: '14px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'rgba(255, 255, 255, 0.5)',
          margin: 0,
        }}
      >
        Почему выбирают нас
      </p>

      {/* Список аргументов доверия */}
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {REASSURANCE_ITEMS.map((item) => (
          <li
            key={item}
            style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}
          >
            <CheckCircle2
              size={18}
              strokeWidth={2}
              color="rgba(255, 255, 255, 0.6)"
              style={{ flexShrink: 0, marginTop: '2px' }}
              aria-hidden="true"
            />
            <span
              style={{
                fontSize: '15px',
                lineHeight: '1.5',
                color: 'rgba(255, 255, 255, 0.85)',
              }}
            >
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
