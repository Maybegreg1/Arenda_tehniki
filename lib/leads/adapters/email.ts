/**
 * Email-адаптер канала уведомлений через SMTP (D-14, D-13).
 * nodemailer — стандарт Node.js для SMTP (у заказчика есть SMTP-доступ).
 * Graceful skip: без кредов → dev-sink в консоль, resolve.
 *
 * Секреты читаются только из server-side env — НИКОГДА не из NEXT_PUBLIC_ (T-03-07).
 */

import nodemailer from 'nodemailer';
import type { ChannelResult, LeadPayload } from '@/lib/leads/types';
import { formatLeadText, formatLeadHtml } from '@/lib/leads/format';

export async function sendEmail(payload: LeadPayload): Promise<ChannelResult> {
  const host = process.env.EMAIL_SMTP_HOST;
  const port = Number(process.env.EMAIL_SMTP_PORT ?? 465);
  const user = process.env.EMAIL_SMTP_USER;
  const pass = process.env.EMAIL_SMTP_PASS;
  const to = process.env.EMAIL_TO;

  // Graceful skip при отсутствии кредов (D-13). НЕ логируем payload — PII (CR-02, T-03-05).
  if (!host || !user || !pass || !to) {
    console.log('[dev-sink:email] skipped (no SMTP credentials)');
    return { channel: 'email', delivered: false };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? user,
    to,
    subject: `Новая заявка: ${payload.formType} — ${payload.name}`,
    text: formatLeadText(payload),
    html: formatLeadHtml(payload),
  });

  return { channel: 'email', delivered: true };
}
