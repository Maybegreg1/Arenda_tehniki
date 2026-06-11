/**
 * Юнит-тесты graceful-skip ветки адаптеров (CR-01, CR-02).
 *
 * Покрывает два инварианта, которые ломались до code-review:
 *  - CR-01: без кредов адаптер возвращает { delivered: false } (skip ≠ доставка),
 *    чтобы оркестратор не считал пропуск успехом.
 *  - CR-02: ветка skip НЕ логирует payload (имя/телефон = PII), только маркер.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { sendEmail } from '@/lib/leads/adapters/email';
import { sendTelegram } from '@/lib/leads/adapters/telegram';
import { appendSheets } from '@/lib/leads/adapters/sheets';
import type { LeadPayload } from '@/lib/leads/types';

// Уникальные PII-строки — если попадут в лог, тест упадёт.
const PII_NAME = 'Секретов Конфиденциал Приватович';
const PII_PHONE = '+79995554433';

const payload: LeadPayload = {
  formType: 'звонок',
  name: PII_NAME,
  phone: PII_PHONE,
  sourcePage: '/',
};

function loggedText(spy: ReturnType<typeof vi.spyOn>): string {
  return spy.mock.calls
    .flat()
    .map((arg: unknown) => (typeof arg === 'string' ? arg : JSON.stringify(arg)))
    .join(' ');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('adapter graceful skip (no credentials)', () => {
  it('sendEmail без кредов → delivered:false и НЕ логирует PII (CR-01, CR-02)', async () => {
    vi.stubEnv('EMAIL_SMTP_HOST', '');
    vi.stubEnv('EMAIL_SMTP_USER', '');
    vi.stubEnv('EMAIL_SMTP_PASS', '');
    vi.stubEnv('EMAIL_TO', '');
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const result = await sendEmail(payload);

    expect(result).toEqual({ channel: 'email', delivered: false });
    const text = loggedText(logSpy);
    expect(text).not.toContain(PII_NAME);
    expect(text).not.toContain(PII_PHONE);
  });

  it('sendTelegram без кредов → delivered:false и НЕ логирует PII (CR-01, CR-02)', async () => {
    vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
    vi.stubEnv('TELEGRAM_CHAT_ID', '');
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const result = await sendTelegram(payload);

    expect(result).toEqual({ channel: 'telegram', delivered: false });
    const text = loggedText(logSpy);
    expect(text).not.toContain(PII_NAME);
    expect(text).not.toContain(PII_PHONE);
  });

  it('appendSheets без кредов → delivered:false и НЕ логирует PII (CR-01, CR-02)', async () => {
    vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL', '');
    vi.stubEnv('GOOGLE_PRIVATE_KEY', '');
    vi.stubEnv('GOOGLE_SPREADSHEET_ID', '');
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    const result = await appendSheets(payload);

    expect(result).toEqual({ channel: 'sheets', delivered: false });
    const text = loggedText(logSpy);
    expect(text).not.toContain(PII_NAME);
    expect(text).not.toContain(PII_PHONE);
  });
});
