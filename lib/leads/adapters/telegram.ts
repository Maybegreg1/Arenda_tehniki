/**
 * Telegram-адаптер канала уведомлений (D-13, D-15).
 * Graceful skip: без кредов → dev-sink в консоль, resolve (не throw).
 * Реальный вызов с ошибкой → throw (оркестратор ловит через allSettled).
 *
 * Секреты читаются только из server-side env — НИКОГДА не из NEXT_PUBLIC_ (T-03-07).
 */

import type { ChannelResult, LeadPayload } from '@/lib/leads/types';
import { formatLeadMessage } from '@/lib/leads/format';

export async function sendTelegram(payload: LeadPayload): Promise<ChannelResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // Graceful skip при отсутствии кредов (D-13, D-15). НЕ логируем payload — PII (CR-02, T-03-05).
  if (!token || !chatId) {
    console.log('[dev-sink:telegram] skipped (no Telegram credentials)');
    return { channel: 'telegram', delivered: false };
  }

  const text = formatLeadMessage(payload);
  const res = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    },
  );

  if (!res.ok) {
    throw new Error(`Telegram error: ${res.status}`);
  }

  return { channel: 'telegram', delivered: true };
}
