/**
 * Оркестратор веера каналов доставки лидов (D-04, D-05, D-18).
 * Не содержит 'use server' — вызывается из Server Action.
 *
 * Семантика:
 *  - Promise.allSettled: сбой одного канала НЕ теряет лид в остальных (D-04)
 *  - Успех = ЛИД РЕАЛЬНО ДОСТАВЛЕН (delivered:true) хотя бы в один канал (CR-01)
 *    — graceful skip (delivered:false, нет кредов) НЕ считается доставкой
 *  - Полный сбой/неконфигурация в production → status:error с fallback-телефоном (D-05)
 *  - В dev (NODE_ENV!=='production') all-skip → success, чтобы тестировать форму локально без кредов
 *  - Rejected-каналы логируются через console.error(r.reason) — PII НЕ логируется (T-03-05)
 *
 * D-18 расширяемость: новый канал = импорт адаптера + добавить в ACTIVE_CHANNELS (index.ts).
 * Оркестратор итерирует список — его не меняют при добавлении каналов.
 */

import { ACTIVE_CHANNELS } from './adapters';
import { FALLBACK_PHONE_DISPLAY } from './constants';
import type { LeadPayload, FormState } from './types';

export async function orchestrateLead(payload: LeadPayload): Promise<FormState> {
  const results = await Promise.allSettled(
    ACTIVE_CHANNELS.map((send) => send(payload)),
  );

  // Логировать только причину ошибки канала, NOT payload — защита PII (T-03-05)
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.error(`Channel ${i} failed:`, r.reason);
    }
  });

  // Успех — ТОЛЬКО если лид реально доставлен (delivered:true). fulfilled с
  // delivered:false = graceful skip (нет кредов) и НЕ является доставкой (CR-01).
  const delivered = results.some(
    (r) => r.status === 'fulfilled' && r.value.delivered,
  );
  if (delivered) {
    return { status: 'success' };
  }

  // Ничего не доставлено. В dev (next dev) каналы без кредов делают graceful skip —
  // не падаем, чтобы форму можно было тестировать локально. В production отсутствие
  // доставки = честная ошибка: НИКОГДА не показываем «успех», если лид никуда не ушёл (CR-01).
  const skipped = results.some(
    (r) => r.status === 'fulfilled' && !r.value.delivered,
  );
  if (skipped && process.env.NODE_ENV !== 'production') {
    console.warn(
      '[leads] dev-sink: ни один канал не настроен — лид НЕ доставлен. ' +
        'Заполните креды в .env.local для реальной доставки.',
    );
    return { status: 'success' };
  }

  // Полный сбой/неконфигурация в production — generic-текст + телефон (D-05, T-03-06)
  return {
    status: 'error',
    message: `Не удалось отправить заявку. Позвоните напрямую: ${FALLBACK_PHONE_DISPLAY}`,
  };
}
