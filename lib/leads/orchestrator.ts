/**
 * Оркестратор веера каналов доставки лидов (D-04, D-05, D-18).
 * Не содержит 'use server' — вызывается из Server Action.
 *
 * Семантика:
 *  - Promise.allSettled: сбой одного канала НЕ теряет лид в остальных (D-04)
 *  - Успех = ≥1 канал fulfilled (D-04)
 *  - Полный сбой → status:error с телефоном-fallback +7 993 290 1611 (D-05)
 *  - Rejected-каналы логируются через console.error(r.reason) — PII НЕ логируется (T-03-05)
 *
 * D-18 расширяемость: новый канал = импорт адаптера + добавить в ACTIVE_CHANNELS (index.ts).
 * Оркестратор итерирует список — его не меняют при добавлении каналов.
 */

import { ACTIVE_CHANNELS } from './adapters';
import type { LeadPayload } from './types';
import type { FormState } from './types';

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

  const anySuccess = results.some((r) => r.status === 'fulfilled');

  if (anySuccess) {
    return { status: 'success' };
  }

  // Полный сбой всех каналов — generic-текст + телефон (D-05, T-03-06)
  return {
    status: 'error',
    message: 'Не удалось отправить заявку. Позвоните напрямую: +7 993 290 1611',
  };
}
