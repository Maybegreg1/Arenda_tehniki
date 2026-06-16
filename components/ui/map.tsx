import DottedMap from 'dotted-map';
import { STEEL } from '@/lib/ui/steel';

/**
 * CoverageMap — статичная точечная карта региона работы с дугами охвата.
 *
 * Server Component (нет 'use client') — dotted-map выполняется на сервере
 * во время сборки (главная статична), поэтому геоданные стран НЕ попадают
 * в клиентский бандл. Без framer-motion и без анимаций: лёгкая статичная SVG.
 *
 * Проекция через map.getPin() — точки точно ложатся на точки-сетку.
 * Подписи — HTML-оверлеем (чёткий текст вне viewBox).
 */

export type GeoCity = { lat: number; lng: number; label: string; pos?: 'top' | 'bottom' };
export type GeoArc = { start: GeoCity; end: GeoCity };

// Регион: вся Россия + СНГ — с побережьями Арктики/Тихого океана и Каспием,
// чтобы силуэт читался как узнаваемая карта (а не россыпь точек).
const REGION = { lat: { min: 35, max: 80 }, lng: { min: 18, max: 180 } } as const;
const DOT_COLOR = '#363B44'; // тихие точки-сетка
const SCALE = 10; // множитель координат для чётких штрихов в viewBox

export function CoverageMap({ arcs, lineColor = STEEL.AMBER }: { arcs: GeoArc[]; lineColor?: string }) {
  const map = new DottedMap({ height: 60, grid: 'diagonal', region: REGION });
  const svgMap = map.getSVG({ radius: 0.22, color: DOT_COLOR, shape: 'circle', backgroundColor: 'transparent' });

  const W = map.image.width;
  const H = map.image.height;
  const vbW = W * SCALE;
  const vbH = H * SCALE;

  const pin = (c: GeoCity) => {
    const p = map.getPin({ lat: c.lat, lng: c.lng });
    return { x: (p?.x ?? 0) * SCALE, y: (p?.y ?? 0) * SCALE };
  };

  const projected = arcs.map((a) => ({ s: pin(a.start), e: pin(a.end) }));

  // Уникальные города для точек и подписей (хаб не дублируется).
  const cityMap = new Map<string, { c: GeoCity; p: { x: number; y: number } }>();
  for (const a of arcs) {
    for (const c of [a.start, a.end]) if (!cityMap.has(c.label)) cityMap.set(c.label, { c, p: pin(c) });
  }
  const cities = [...cityMap.values()];

  const curve = (s: { x: number; y: number }, e: { x: number; y: number }) => {
    const midX = (s.x + e.x) / 2;
    const lift = Math.min(Math.max(Math.hypot(e.x - s.x, e.y - s.y) * 0.28, 45), 150);
    return `M ${s.x} ${s.y} Q ${midX} ${Math.min(s.y, e.y) - lift} ${e.x} ${e.y}`;
  };

  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl"
      style={{ aspectRatio: `${W} / ${H}`, background: STEEL.STEEL, border: `1px solid ${STEEL.BORDER}` }}
    >
      {/* Точечная подложка — статичный data-URI SVG (сгенерирован на сервере) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUri}
        alt="Карта региона работы — Западная Сибирь, Казахстан, Якутия"
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_12%,white_88%,transparent)]"
      />

      {/* Дуги охвата + точки городов (статично) */}
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cm-path" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0" />
            <stop offset="50%" stopColor={lineColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {projected.map((d, i) => (
          <path key={i} d={curve(d.s, d.e)} fill="none" stroke="url(#cm-path)" strokeWidth={2} strokeLinecap="round" />
        ))}

        {cities.map(({ c, p }) => (
          <g key={c.label}>
            <circle cx={p.x} cy={p.y} r={9} fill={lineColor} opacity="0.18" />
            <circle cx={p.x} cy={p.y} r={4.5} fill={lineColor} />
          </g>
        ))}
      </svg>

      {/* Подписи городов — HTML-оверлей (чёткий текст) */}
      {cities.map(({ c, p }) => (
        <span
          key={c.label}
          className={`pointer-events-none absolute -translate-x-1/2 whitespace-nowrap px-2 py-0.5 text-[11px] font-medium ${
            c.pos === 'bottom' ? 'translate-y-[70%]' : '-translate-y-[170%]'
          }`}
          style={{
            left: `${(p.x / vbW) * 100}%`,
            top: `${(p.y / vbH) * 100}%`,
            background: 'rgba(22,24,29,0.85)',
            border: `1px solid ${STEEL.BORDER}`,
            borderRadius: '6px',
            color: STEEL.FG,
            fontFamily: 'var(--font-plex-mono), monospace',
          }}
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}
