/**
 * Zod-схемы валидации лидов с нормализацией телефона (D-08).
 * Импорт: `import { z } from 'zod'` — Zod v4 без отдельного @types.
 *
 * Honeypot НЕ в схеме — проверяется в Server Action ДО parse (Wave 2).
 * Slug equipment валидируется по EQUIPMENT downstream (не здесь).
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Нормализация телефона (D-08)
// Поддерживает РФ и Казахстан — оба +7.
// ---------------------------------------------------------------------------

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  // 11 цифр, начинающихся с 8 или 7 → +7 + последние 10
  if (digits.length === 11 && (digits[0] === '8' || digits[0] === '7')) {
    return '+7' + digits.slice(1);
  }
  // 10 цифр → +7 + 10 цифр
  if (digits.length === 10) {
    return '+7' + digits;
  }
  // Вернуть как есть — Zod refine дальше отклонит невалидное значение
  return raw;
}

// ---------------------------------------------------------------------------
// Схема телефона (реиспользуется в обеих схемах)
// ---------------------------------------------------------------------------

const phoneSchema = z
  .string()
  .min(1, 'Укажите телефон')
  .transform(normalizePhone)
  .refine((v) => /^\+7\d{10}$/.test(v), 'Введите корректный номер телефона (РФ или Казахстан)');

// ---------------------------------------------------------------------------
// Схема полной формы заявки (LEAD-01, D-07)
// ---------------------------------------------------------------------------

export const leadSchemaFull = z.object({
  formType: z.literal('заявка'),
  name: z
    .string()
    .min(1, 'Укажите имя')
    .min(2, 'Имя должно содержать не менее 2 символов')
    .max(100),
  phone: phoneSchema,
  comment: z
    .string()
    .max(500, 'Комментарий не должен превышать 500 символов')
    .optional(),
  /** Slug техники из data/equipment.ts — валидируется по EQUIPMENT downstream */
  equipment: z.string().optional(),
  months: z.coerce.number().int().min(1).max(60).optional(),
  estimatedCost: z.string().optional(),
  sourcePage: z.string().default('/'),
});

// ---------------------------------------------------------------------------
// Схема формы быстрого звонка (LEAD-02)
// Только имя + телефон + sourcePage.
// ---------------------------------------------------------------------------

export const leadSchemaCallback = z.object({
  formType: z.literal('звонок'),
  name: z
    .string()
    .min(1, 'Укажите имя')
    .min(2, 'Имя должно содержать не менее 2 символов')
    .max(100),
  phone: phoneSchema,
  sourcePage: z.string().default('/'),
});
