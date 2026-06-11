/**
 * Форматтер уведомлений лида для всех адаптеров (D-07, T-03-02).
 * DRY: единый источник текста — все адаптеры используют эти функции.
 *
 * escapeHtml защищает от HTML-инъекций в Telegram parse_mode HTML и email html-часть.
 * Все имена полей — по-русски (это уведомление менеджеру, не клиенту).
 */

import type { LeadPayload } from './types';

// ---------------------------------------------------------------------------
// Экранирование HTML-спецсимволов (T-03-02)
// ---------------------------------------------------------------------------

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// Telegram HTML: форматированное сообщение с <b> (parse_mode HTML)
// ---------------------------------------------------------------------------

export function formatLeadMessage(payload: LeadPayload): string {
  const lines: string[] = [
    `<b>Новое обращение: ${escapeHtml(payload.formType)}</b>`,
    '',
    `<b>Имя:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> ${escapeHtml(payload.phone)}`,
  ];

  if (payload.formType === 'заявка') {
    if (payload.comment) {
      lines.push(`<b>Комментарий:</b> ${escapeHtml(payload.comment)}`);
    }
    if (payload.equipment) {
      lines.push(`<b>Техника:</b> ${escapeHtml(payload.equipment)}`);
    }
    if (payload.months != null) {
      lines.push(`<b>Срок аренды:</b> ${payload.months} мес.`);
    }
    if (payload.estimatedCost) {
      lines.push(`<b>Ориентировочная стоимость:</b> ${escapeHtml(payload.estimatedCost)}`);
    }
  }

  lines.push(`<b>Страница-источник:</b> ${escapeHtml(payload.sourcePage)}`);

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Plain text: для email text/plain части
// ---------------------------------------------------------------------------

export function formatLeadText(payload: LeadPayload): string {
  const lines: string[] = [
    `Новое обращение: ${payload.formType}`,
    '',
    `Имя: ${payload.name}`,
    `Телефон: ${payload.phone}`,
  ];

  if (payload.formType === 'заявка') {
    if (payload.comment) {
      lines.push(`Комментарий: ${payload.comment}`);
    }
    if (payload.equipment) {
      lines.push(`Техника: ${payload.equipment}`);
    }
    if (payload.months != null) {
      lines.push(`Срок аренды: ${payload.months} мес.`);
    }
    if (payload.estimatedCost) {
      lines.push(`Ориентировочная стоимость: ${payload.estimatedCost}`);
    }
  }

  lines.push(`Страница-источник: ${payload.sourcePage}`);

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// HTML: для email text/html части
// ---------------------------------------------------------------------------

export function formatLeadHtml(payload: LeadPayload): string {
  const rows: string[] = [
    `<tr><td><strong>Тип обращения</strong></td><td>${escapeHtml(payload.formType)}</td></tr>`,
    `<tr><td><strong>Имя</strong></td><td>${escapeHtml(payload.name)}</td></tr>`,
    `<tr><td><strong>Телефон</strong></td><td>${escapeHtml(payload.phone)}</td></tr>`,
  ];

  if (payload.formType === 'заявка') {
    if (payload.comment) {
      rows.push(`<tr><td><strong>Комментарий</strong></td><td>${escapeHtml(payload.comment)}</td></tr>`);
    }
    if (payload.equipment) {
      rows.push(`<tr><td><strong>Техника</strong></td><td>${escapeHtml(payload.equipment)}</td></tr>`);
    }
    if (payload.months != null) {
      rows.push(`<tr><td><strong>Срок аренды</strong></td><td>${payload.months} мес.</td></tr>`);
    }
    if (payload.estimatedCost) {
      rows.push(`<tr><td><strong>Ориентировочная стоимость</strong></td><td>${escapeHtml(payload.estimatedCost)}</td></tr>`);
    }
  }

  rows.push(`<tr><td><strong>Страница-источник</strong></td><td>${escapeHtml(payload.sourcePage)}</td></tr>`);

  return `<table style="border-collapse:collapse;font-family:sans-serif;font-size:14px;">
  <tbody>
    ${rows.join('\n    ')}
  </tbody>
</table>`;
}
