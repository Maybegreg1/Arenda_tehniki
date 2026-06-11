/**
 * Реестр активных каналов доставки лидов (D-18).
 * ACTIVE_CHANNELS — единственное место регистрации каналов.
 * Оркестратор (lib/leads/orchestrator.ts) итерирует этот массив — его не трогать.
 *
 * D-18: Добавить MAX = импорт sendMax + добавить в ACTIVE_CHANNELS; оркестратор не меняется.
 * MAX-адаптер НЕ реализован в Фазе 3 (graceful skip через отсутствие в массиве).
 */

import type { LeadPayload } from '@/lib/leads/types';
import { sendEmail } from './email';
import { sendTelegram } from './telegram';
import { appendSheets } from './sheets';

export const ACTIVE_CHANNELS: ReadonlyArray<(p: LeadPayload) => Promise<void>> = [
  sendEmail,
  sendTelegram,
  appendSheets,
];
