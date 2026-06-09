'use client';

/**
 * Header — STUB for Phase 1 (plan 01-01).
 * Full sticky nav + hamburger + scroll-shadow implementation lands in plan 01-02,
 * which replaces ONLY this file. app/layout.tsx wiring is final and must not change.
 *
 * Marked 'use client' now because the plan-02 implementation needs useState/useEffect;
 * declaring the boundary here keeps the layout contract stable.
 */
export function Header() {
  return (
    <header
      className="sticky top-0 z-50 flex items-center"
      style={{ background: '#0F2A47', height: '72px' }}
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8">
        <span className="text-[20px] font-bold text-white">[Header]</span>
      </div>
    </header>
  );
}
