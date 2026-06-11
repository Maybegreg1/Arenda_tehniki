'use server';

/**
 * Server Action для отправки лида (LEAD-04, D-09).
 * Порядок защиты строго:
 *   1. Honeypot-проверка (поле 'website' должно быть пустым) — ДО parse и ДО оркестрации (D-09)
 *   2. Выбор Zod-схемы по formType
 *   3. safeParse → статус validation при ошибке (LEAD-04, D-08)
 *   4. orchestrateLead(parsed.data) → возврат результата
 *
 * FormState реэкспортируется из @/lib/leads/types — единый источник правды.
 */

export type { FormState } from '@/lib/leads/types';

import { leadSchemaFull, leadSchemaCallback } from '@/lib/leads/schema';
import { orchestrateLead } from '@/lib/leads/orchestrator';
import type { FormState } from '@/lib/leads/types';

export async function submitLead(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  // 1. Honeypot-проверка ПЕРВОЙ — до любого parse и до оркестрации (D-09, T-03-04)
  if (formData.get('website')) {
    return { status: 'error', message: 'Spam detected' };
  }

  // 2. Выбор схемы по дискриминатору типа обращения
  const formType = formData.get('formType') as string;
  const schema = formType === 'звонок' ? leadSchemaCallback : leadSchemaFull;

  // 3. Валидация Zod → невалидный телефон и пустое имя отсекаются здесь (LEAD-04)
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: 'validation',
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  // 4. Делегировать оркестратору — он сам вернёт success/error (D-04, D-05)
  return orchestrateLead(parsed.data);
}
