/**
 * Палитра тёмного индустриального дизайна главной (Phase 5 PoC, перенос из v0).
 *
 * Hardcoded hex — единый источник цвета для тёмных секций главной
 * (как и остальной проект: Tailwind v4 caveat — цвета через inline style).
 * Layout остаётся на Tailwind-классах; через эти константы красим только цвета.
 *
 * Соответствие токенам исходного дизайна (oklch → hex):
 *   background → BG, card → CARD, secondary/muted → SECONDARY, steel → STEEL,
 *   border → BORDER, foreground → FG, muted-foreground → MUTED,
 *   primary (hi-vis amber) → AMBER, primary-foreground → AMBER_INK.
 */

export const STEEL = {
  /** Базовый фон секций — глубокий графит со слабым холодным оттенком. */
  BG: '#16181D',
  /** Карточки / панели на фоне. */
  CARD: '#1E2128',
  /** Приподнятая поверхность (hover, иконочные плашки). */
  SECONDARY: '#2A2E36',
  /** Самый «стальной» фон (география). */
  STEEL: '#23262D',
  /** Хайрлайн-границы. */
  BORDER: '#383C45',
  /** Основной текст. */
  FG: '#F2F3F5',
  /** Приглушённый текст. */
  MUTED: '#A4A8B0',
  /** Акцент — сигнальный янтарь (hi-vis). Только на CTA/числах/иконках. */
  AMBER: '#F5A623',
  /** Тёмный «чернильный» цвет текста на янтарных кнопках. */
  AMBER_INK: '#1B1505',
} as const;
