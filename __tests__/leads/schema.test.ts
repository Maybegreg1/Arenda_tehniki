/**
 * Юнит-тесты валидации и нормализации телефона (D-15, D-08).
 *
 * Покрывает:
 *  - normalizePhone: 4 формата входа → +7XXXXXXXXXX (D-08, РФ+КЗ)
 *  - Слишком короткий/длинный номер → схема отклоняет
 *  - leadSchemaFull без имени → "Укажите имя"
 *  - leadSchemaCallback игнорирует лишние поля (только имя+тел)
 */

import { describe, it, expect } from 'vitest';
import { normalizePhone, leadSchemaFull, leadSchemaCallback } from '@/lib/leads/schema';

// ---------------------------------------------------------------------------
// normalizePhone — 4+ формата входа (D-08)
// ---------------------------------------------------------------------------

describe('normalizePhone', () => {
  it('нормализует 8XXXXXXXXXX (11 цифр с 8): 8 (913) 123-45-67 → +79131234567', () => {
    expect(normalizePhone('8 (913) 123-45-67')).toBe('+79131234567');
  });

  it('нормализует +7 с пробелами (11 цифр): +7 913 123 45 67 → +79131234567', () => {
    expect(normalizePhone('+7 913 123 45 67')).toBe('+79131234567');
  });

  it('нормализует 7XXXXXXXXXX без +: 79131234567 → +79131234567', () => {
    expect(normalizePhone('79131234567')).toBe('+79131234567');
  });

  it('нормализует 10 цифр без кода страны: 9131234567 → +79131234567', () => {
    expect(normalizePhone('9131234567')).toBe('+79131234567');
  });

  it('Казахстан: +7 777 123 45 67 → +77771234567', () => {
    // Казахстан тоже использует +7 (D-08)
    expect(normalizePhone('+7 777 123 45 67')).toBe('+77771234567');
  });

  it('слишком короткий номер возвращается как есть (Zod отклонит дальше)', () => {
    const result = normalizePhone('123');
    // Не должен стать +7... — возвращается как есть
    expect(result).toBe('123');
  });
});

// ---------------------------------------------------------------------------
// leadSchemaFull — полная форма заявки
// ---------------------------------------------------------------------------

describe('leadSchemaFull', () => {
  it('принимает валидную заявку и нормализует телефон', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: 'Иван Иванов',
      phone: '8 (913) 123-45-67',
      sourcePage: '/',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+79131234567');
      expect(result.data.formType).toBe('заявка');
    }
  });

  it('отклоняет слишком короткий телефон с текстом "Введите корректный номер телефона (РФ или Казахстан)"', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: 'Иван',
      phone: '123',
      sourcePage: '/',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const msgs = result.error.flatten().fieldErrors.phone ?? [];
      expect(msgs.some((m) => m.includes('Введите корректный номер телефона (РФ или Казахстан)'))).toBe(true);
    }
  });

  it('отклоняет слишком длинный телефон с текстом корректного номера', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: 'Иван',
      phone: '8123456789012', // 13 цифр — не нормализуется в валидный формат
      sourcePage: '/',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const msgs = result.error.flatten().fieldErrors.phone ?? [];
      expect(msgs.length).toBeGreaterThan(0);
    }
  });

  it('отклоняет пустое имя с "Укажите имя"', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: '',
      phone: '+79131234567',
      sourcePage: '/',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const msgs = result.error.flatten().fieldErrors.name ?? [];
      expect(msgs.some((m) => m === 'Укажите имя')).toBe(true);
    }
  });

  it('принимает заявку с опциональными полями', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: 'Сергей Петров',
      phone: '+79131234567',
      comment: 'Комментарий',
      equipment: 'crane-sany-500',
      months: 3,
      estimatedCost: '450 000 ₽/мес.',
      sourcePage: '/catalog/crane-sany-500',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.equipment).toBe('crane-sany-500');
      expect(result.data.months).toBe(3);
    }
  });
});

// ---------------------------------------------------------------------------
// leadSchemaCallback — форма быстрого звонка
// ---------------------------------------------------------------------------

describe('leadSchemaCallback', () => {
  it('принимает звонок с именем и телефоном', () => {
    const result = leadSchemaCallback.safeParse({
      formType: 'звонок',
      name: 'Сергей',
      phone: '9131234567',
      sourcePage: '/catalog',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.formType).toBe('звонок');
      expect(result.data.phone).toBe('+79131234567');
    }
  });

  it('игнорирует лишнее поле comment (callback — только имя+тел)', () => {
    const result = leadSchemaCallback.safeParse({
      formType: 'звонок',
      name: 'Алексей',
      phone: '+79131234567',
      sourcePage: '/',
      comment: 'Это поле игнорируется в callback',  // лишнее поле
    });
    // Zod по умолчанию strip-ует лишние поля
    expect(result.success).toBe(true);
    if (result.success) {
      // comment не должен быть в выходных данных
      expect('comment' in result.data).toBe(false);
    }
  });

  it('отклоняет звонок без имени', () => {
    const result = leadSchemaCallback.safeParse({
      formType: 'звонок',
      name: '',
      phone: '+79131234567',
      sourcePage: '/',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.name).toBeDefined();
    }
  });
});
