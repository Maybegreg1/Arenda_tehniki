/**
 * Контактные константы движка лидов.
 * Единый источник правды для fallback-телефона (D-05) — используется и сервером
 * (orchestrator), и клиентом (FormError). Без server-only зависимостей —
 * безопасно импортировать в client-компоненты.
 */

/** Отображаемый формат телефона-fallback (D-05). */
export const FALLBACK_PHONE_DISPLAY = '+7 993 290-16-11';

/** E.164 для tel:-ссылок. */
export const FALLBACK_PHONE_E164 = '+79932901611';
