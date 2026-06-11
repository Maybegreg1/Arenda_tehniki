/**
 * Google Sheets-адаптер канала уведомлений (D-16, D-13).
 * Graceful skip: без кредов → dev-sink в консоль, resolve.
 * Строит ровно 9 колонок в порядке D-16 (без колонки «статус»).
 *
 * КРИТИЧНО: private_key ОБЯЗАТЕЛЬНО проходит .replace(/\n/g, '\n')
 * перед GoogleAuth — иначе PEM-ошибка (RESEARCH §Ошибка 1).
 *
 * Секреты читаются только из server-side env — НИКОГДА не из NEXT_PUBLIC_ (T-03-07).
 */

import { google } from 'googleapis';
import type { ChannelResult, LeadPayload } from '@/lib/leads/types';

export async function appendSheets(payload: LeadPayload): Promise<ChannelResult> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  // КРИТИЧНО: replace /\n/ → '\n' — env хранит \n как два символа (RESEARCH Ошибка 1)
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? 'Лиды';

  // Graceful skip при отсутствии кредов (D-13). НЕ логируем payload — PII (CR-02, T-03-05).
  if (!email || !key || !spreadsheetId) {
    console.log('[dev-sink:sheets] skipped (no Google credentials)');
    return { channel: 'sheets', delivered: false };
  }

  const auth = new google.auth.GoogleAuth({
    credentials: { client_email: email, private_key: key },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  // 9 колонок строго в порядке D-16 (без колонки «статус»):
  // дата/время | тип обращения | имя | телефон | комментарий | техника | срок | ориентир. стоимость | страница-источник
  const row = [
    new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }),
    payload.formType,
    payload.name,
    payload.phone,
    payload.formType === 'заявка' ? (payload.comment ?? '') : '',
    payload.formType === 'заявка' ? (payload.equipment ?? '') : '',
    payload.formType === 'заявка' ? (payload.months ?? '') : '',
    payload.formType === 'заявка' ? (payload.estimatedCost ?? '') : '',
    payload.sourcePage,
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:I`,
    valueInputOption: 'RAW',
    requestBody: { values: [row] },
  });

  return { channel: 'sheets', delivered: true };
}
