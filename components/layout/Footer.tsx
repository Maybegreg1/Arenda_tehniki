/**
 * Footer — STUB for Phase 1 (plan 01-01).
 * Full 3-column footer + copyright bar implementation lands in plan 01-03,
 * which replaces ONLY this file. app/layout.tsx wiring is final and must not change.
 *
 * Server Component — no interactivity, so it stays a server component (no client directive).
 */
export function Footer() {
  return (
    <footer style={{ background: '#0F2A47' }}>
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-12">
        <span className="text-[14px]" style={{ color: '#8899AA' }}>
          [Footer]
        </span>
      </div>
    </footer>
  );
}
