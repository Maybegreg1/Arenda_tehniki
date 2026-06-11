/**
 * Юнит-тесты оркестратора веера и Server Action submitLead (D-15).
 *
 * Архитектура моков:
 *  - orchestrateLead-тесты: используют РЕАЛЬНЫЙ orchestrateLead + мокают ACTIVE_CHANNELS
 *  - submitLead-тесты: мокают orchestrateLead через spy на реальный модуль
 *
 * Покрывает:
 *  - Частичный сбой (1 канал reject + 2 fulfill) → success (D-04, success criterion 3)
 *  - Полный сбой (все каналы reject) → error с +7 993 290 1611 (D-05)
 *  - console.error при reject: только reason, не payload (T-03-05)
 *  - submitLead honeypot-gate → error без вызова orchestrateLead (D-09)
 *  - submitLead невалидный телефон → validation с errors.phone (LEAD-04)
 *  - submitLead валидная заявка → делегирует в orchestrateLead (D-04)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// vi.hoisted: переменные для фабрики vi.mock (hoisted до начала файла)
// ---------------------------------------------------------------------------

type ChResult = { channel: string; delivered: boolean };
const DELIVERED: ChResult = { channel: 'mock', delivered: true };
const SKIPPED: ChResult = { channel: 'mock', delivered: false };

const { mockChannel0, mockChannel1, mockChannel2 } = vi.hoisted(() => ({
  mockChannel0: vi.fn<() => Promise<{ channel: string; delivered: boolean }>>(),
  mockChannel1: vi.fn<() => Promise<{ channel: string; delivered: boolean }>>(),
  mockChannel2: vi.fn<() => Promise<{ channel: string; delivered: boolean }>>(),
}));

// Мок ACTIVE_CHANNELS для orchestrateLead-тестов (каналы управляемые)
vi.mock('@/lib/leads/adapters', () => ({
  ACTIVE_CHANNELS: [mockChannel0, mockChannel1, mockChannel2],
}));

// Импортируем РЕАЛЬНЫЙ orchestrateLead (не мокаем модуль orchestrator)
import { orchestrateLead } from '@/lib/leads/orchestrator';
// Импортируем orchestrator модуль для spy в submitLead-тестах
import * as orchestratorModule from '@/lib/leads/orchestrator';
import { submitLead } from '@/app/actions/submitLead';

// ---------------------------------------------------------------------------
// orchestrateLead тесты (РЕАЛЬНАЯ реализация, мокаем только каналы)
// ---------------------------------------------------------------------------

describe('orchestrateLead', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  const payload = {
    formType: 'заявка' as const,
    name: 'Тест Тестов',
    phone: '+79131234567',
    sourcePage: '/',
  };

  it('все каналы доставили (delivered:true) → status success (D-04)', async () => {
    mockChannel0.mockResolvedValue(DELIVERED);
    mockChannel1.mockResolvedValue(DELIVERED);
    mockChannel2.mockResolvedValue(DELIVERED);

    const result = await orchestrateLead(payload);

    expect(result).toEqual({ status: 'success' });
  });

  it('1 канал reject + 2 доставили (частичный сбой) → status success (D-04, success criterion 3)', async () => {
    mockChannel0.mockRejectedValue(new Error('email failed'));
    mockChannel1.mockResolvedValue(DELIVERED);
    mockChannel2.mockResolvedValue(DELIVERED);

    const result = await orchestrateLead(payload);

    // Лид НЕ потерян — ≥1 канал реально доставил
    expect(result).toEqual({ status: 'success' });
  });

  it('все каналы reject (полный сбой) → status error с fallback-телефоном (D-05)', async () => {
    mockChannel0.mockRejectedValue(new Error('email failed'));
    mockChannel1.mockRejectedValue(new Error('telegram failed'));
    mockChannel2.mockRejectedValue(new Error('sheets failed'));

    const result = await orchestrateLead(payload);

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.message).toContain('+7 993 290-16-11');
    }
  });

  it('CR-01: все каналы skip (delivered:false) в PRODUCTION → status error, НЕ success', async () => {
    // Без кредов каждый адаптер делает graceful skip → delivered:false.
    // В production это НЕ должно показываться как успех — иначе silent lead loss.
    vi.stubEnv('NODE_ENV', 'production');
    mockChannel0.mockResolvedValue(SKIPPED);
    mockChannel1.mockResolvedValue(SKIPPED);
    mockChannel2.mockResolvedValue(SKIPPED);

    const result = await orchestrateLead(payload);

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.message).toContain('+7 993 290-16-11');
    }
  });

  it('CR-01: 2 skip + 1 доставил в production → status success (лид доставлен)', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    mockChannel0.mockResolvedValue(SKIPPED);
    mockChannel1.mockResolvedValue(DELIVERED);
    mockChannel2.mockResolvedValue(SKIPPED);

    const result = await orchestrateLead(payload);

    expect(result).toEqual({ status: 'success' });
  });

  it('dev-sink: все каналы skip в dev (NODE_ENV!==production) → success для локального теста', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockChannel0.mockResolvedValue(SKIPPED);
    mockChannel1.mockResolvedValue(SKIPPED);
    mockChannel2.mockResolvedValue(SKIPPED);

    const result = await orchestrateLead(payload);

    expect(result).toEqual({ status: 'success' });
    expect(warnSpy).toHaveBeenCalled(); // явный warn, не тихо (CR-01)
    warnSpy.mockRestore();
  });

  it('console.error вызван для rejected каналов — но payload не логируется (T-03-05)', async () => {
    const error0 = new Error('email failed');
    const error2 = new Error('sheets failed');
    mockChannel0.mockRejectedValue(error0);
    mockChannel1.mockResolvedValue(DELIVERED);
    mockChannel2.mockRejectedValue(error2);

    await orchestrateLead(payload);

    // console.error должен быть вызван для каждого rejected
    expect(consoleErrorSpy).toHaveBeenCalledTimes(2);

    // Проверить, что payload НЕ передаётся в console.error (PII-защита)
    for (const call of consoleErrorSpy.mock.calls) {
      const callArgs = call as unknown[];
      expect(callArgs).not.toContain(payload);
      // Второй аргумент — reason (Error), не payload-объект
      expect(callArgs[1]).toBeInstanceOf(Error);
    }
  });

  it('2 канала reject + 1 resolve → error логируется для каждого rejected, статус success', async () => {
    mockChannel0.mockRejectedValue(new Error('email failed'));
    mockChannel1.mockRejectedValue(new Error('telegram failed'));
    mockChannel2.mockResolvedValue(DELIVERED);

    const result = await orchestrateLead(payload);

    expect(result.status).toBe('success'); // ≥1 реально доставил
    expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
  });
});

// ---------------------------------------------------------------------------
// submitLead тесты (spy на orchestrateLead из реального модуля)
// ---------------------------------------------------------------------------

describe('submitLead', () => {
  const prevState = { status: 'idle' as const };
  let orchestrateLeadSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    orchestrateLeadSpy = vi.spyOn(orchestratorModule, 'orchestrateLead');
  });

  afterEach(() => {
    orchestrateLeadSpy.mockRestore();
  });

  function makeFormData(fields: Record<string, string>): FormData {
    const fd = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      fd.append(key, value);
    }
    return fd;
  }

  it('honeypot заполнен → status error, orchestrateLead НЕ вызван (D-09)', async () => {
    orchestrateLeadSpy.mockResolvedValue({ status: 'success' });

    const fd = makeFormData({
      website: 'http://spam.example.com', // honeypot заполнен
      formType: 'заявка',
      name: 'Бот Спамер',
      phone: '+79131234567',
      sourcePage: '/',
    });

    const result = await submitLead(prevState, fd);

    // Результат НЕ success — spam detected
    expect(result.status).not.toBe('success');
    // orchestrateLead НЕ был вызван
    expect(orchestrateLeadSpy).toHaveBeenCalledTimes(0);
  });

  it('невалидный телефон → status validation с errors.phone (LEAD-04, D-08)', async () => {
    orchestrateLeadSpy.mockResolvedValue({ status: 'success' });

    const fd = makeFormData({
      website: '', // honeypot пустой
      formType: 'заявка',
      name: 'Иван Иванов',
      phone: '123', // слишком короткий
      sourcePage: '/',
    });

    const result = await submitLead(prevState, fd);

    expect(result.status).toBe('validation');
    if (result.status === 'validation') {
      expect(result.errors.phone).toBeDefined();
      expect(result.errors.phone.length).toBeGreaterThan(0);
    }
    // orchestrateLead НЕ вызван при невалидных данных
    expect(orchestrateLeadSpy).toHaveBeenCalledTimes(0);
  });

  it('валидная заявка → делегирует в orchestrateLead и возвращает её результат', async () => {
    const expectedResult = { status: 'success' as const };
    orchestrateLeadSpy.mockResolvedValue(expectedResult);

    const fd = makeFormData({
      website: '', // honeypot пустой
      formType: 'заявка',
      name: 'Иван Иванов',
      phone: '+79131234567',
      sourcePage: '/',
    });

    const result = await submitLead(prevState, fd);

    expect(result).toEqual(expectedResult);
    expect(orchestrateLeadSpy).toHaveBeenCalledTimes(1);
  });

  it('валидный звонок (formType=звонок) → schema callback, orchestrateLead вызван с нормализованным телефоном', async () => {
    orchestrateLeadSpy.mockResolvedValue({ status: 'success' as const });

    const fd = makeFormData({
      website: '',
      formType: 'звонок',
      name: 'Сергей',
      phone: '9131234567', // 10 цифр — нормализуется
      sourcePage: '/catalog',
    });

    const result = await submitLead(prevState, fd);

    expect(result.status).toBe('success');
    expect(orchestrateLeadSpy).toHaveBeenCalledTimes(1);
    // Проверить, что данные нормализованы (phone → +7...)
    const callArgs = orchestrateLeadSpy.mock.calls[0][0] as { phone: string; formType: string };
    expect(callArgs.phone).toBe('+79131234567');
    expect(callArgs.formType).toBe('звонок');
  });
});
