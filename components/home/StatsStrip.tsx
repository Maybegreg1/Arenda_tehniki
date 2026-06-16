'use client';

import { useEffect, useRef, useState } from 'react';
import { STEEL } from './steel-theme';

/**
 * Полоса показателей со счётчиком (стилистика из дизайн-хэндофа «СибКран»).
 * Счёт запускается один раз при попадании секции во вьюпорт; уважает
 * prefers-reduced-motion (тогда сразу финальное значение).
 */

const STATS = [
  { target: 30, suffix: '+', label: 'лет на рынке\nаренды техники' },
  { target: 250, suffix: ' т', label: 'макс. грузоподъёмность\nгусеничных кранов' },
  { target: 100, suffix: '+', label: 'единиц техники\nв собственном парке' },
  { target: 0, suffix: ' ₽', label: 'залог за технику\nработаем по договору' },
] as const;

const DURATION = 1100;

export function StatsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<number[]>(STATS.map(() => 0));
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const run = () => {
      if (started.current) return;
      started.current = true;

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        setValues(STATS.map((s) => s.target));
        return;
      }

      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / DURATION, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setValues(STATS.map((s) => Math.round(s.target * eased)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      run();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && run()),
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      aria-label="Показатели"
      style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}`, borderBottom: `1px solid ${STEEL.BORDER}` }}
    >
      <div
        ref={ref}
        className="mx-auto grid max-w-[1400px] grid-cols-2 gap-px lg:grid-cols-4"
        style={{ background: STEEL.BORDER }}
      >
        {STATS.map((s, i) => (
          <div key={s.label} className="px-7 py-9" style={{ background: STEEL.CARD }}>
            <div
              className="tnum text-[clamp(2.2rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.03em]"
              style={{ color: STEEL.FG }}
            >
              {values[i]}
              <span className="text-[0.55em]" style={{ color: STEEL.AMBER }}>
                {s.suffix}
              </span>
            </div>
            <div
              className="mt-2.5 whitespace-pre-line text-[0.78rem] leading-[1.45] tracking-[0.04em]"
              style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
