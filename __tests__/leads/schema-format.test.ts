/**
 * TDD RED: Task 4 behavior tests.
 * Tests for lib/leads/schema.ts and lib/leads/format.ts.
 * These tests are written BEFORE the implementation (RED phase).
 */

import { describe, it, expect } from 'vitest';
import { normalizePhone, leadSchemaFull, leadSchemaCallback } from '@/lib/leads/schema';
import { formatLeadMessage, escapeHtml } from '@/lib/leads/format';

describe('normalizePhone', () => {
  it('normalizes 8 (913) 123-45-67 → +79131234567', () => {
    expect(normalizePhone('8 (913) 123-45-67')).toBe('+79131234567');
  });

  it('normalizes +7 913 123 45 67 → +79131234567', () => {
    expect(normalizePhone('+7 913 123 45 67')).toBe('+79131234567');
  });

  it('normalizes 79131234567 → +79131234567', () => {
    expect(normalizePhone('79131234567')).toBe('+79131234567');
  });

  it('normalizes 9131234567 (10 digits) → +79131234567', () => {
    expect(normalizePhone('9131234567')).toBe('+79131234567');
  });
});

describe('leadSchemaFull', () => {
  it('parses valid full lead and normalizes phone', () => {
    const result = leadSchemaFull.safeParse({
      formType: 'заявка',
      name: 'Иван Иванов',
      phone: '8 (913) 123-45-67',
      sourcePage: '/',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+79131234567');
    }
  });

  it('rejects phone "123" with correct error message', () => {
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

  it('rejects empty name with "Укажите имя"', () => {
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
});

describe('leadSchemaCallback', () => {
  it('parses callback with formType звонок, name and phone', () => {
    const result = leadSchemaCallback.safeParse({
      formType: 'звонок',
      name: 'Сергей',
      phone: '9131234567',
      sourcePage: '/catalog',
    });
    expect(result.success).toBe(true);
  });
});

describe('escapeHtml', () => {
  it('escapes < > & in HTML injection attempt', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
  });
});

describe('formatLeadMessage', () => {
  it('escapes HTML special chars in name and comment', () => {
    const result = formatLeadMessage({
      formType: 'заявка',
      name: '<b>Иван</b>',
      phone: '+79131234567',
      comment: 'A & B > C',
      sourcePage: '/',
    });
    expect(result).not.toContain('<b>Иван</b>');
    expect(result).toContain('&lt;b&gt;Иван&lt;/b&gt;');
    expect(result).toContain('A &amp; B &gt; C');
  });
});
