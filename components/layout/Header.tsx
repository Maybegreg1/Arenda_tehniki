'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { STEEL } from '@/lib/ui/steel';

/**
 * Header — sticky site header (UI-SPEC §Header Structure, §Nav Link States).
 *
 * Client component: useState (scroll shadow, mobile menu) + useEffect (scroll
 * listener, route-change close, Escape close).
 *
 * Catalog has only three groups, so they live directly in the nav — no dropdown,
 * no extra click. Desktop (lg+): logo + nav (Главная · Краны · Буровые установки ·
 * Спецтехника · Контакты) + orange CTA. Below lg: hamburger → navy panel.
 *
 * Color reservation (UI-SPEC §Color): #F5A623 only on the CTA and active-nav underline.
 */

const NAV_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/', label: 'Главная' },
  { href: '/catalog#crane', label: 'Краны' },
  { href: '/catalog#drilling', label: 'Буровые установки' },
  { href: '/catalog#special', label: 'Спецтехника' },
  // /#contacts — homepage anchor (D-20); no prefetch workaround needed (real target)
  { href: '/#contacts', label: 'Контакты' },
];

// Tailwind v4 caveat: CSS vars don't resolve in client components — use hardcoded hex.
const NAV_DEFAULT = STEEL.MUTED;
const NAV_ACTIVE = STEEL.FG;
const ACCENT = STEEL.AMBER;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Scroll-spy: на /catalog подсвечиваем категорию, секция которой сейчас вверху.
  const [activeHash, setActiveHash] = useState<string | null>(null);

  // Scroll shadow — passive listener for performance.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on route change (App Router keeps layout mounted, Pitfall 6).
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close the mobile menu on Escape while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Scroll-spy on /catalog — active category = the last section whose top has
  // crossed a trigger line just below the sticky header. rAF-throttled scroll
  // listener; only attaches on the catalog route.
  useEffect(() => {
    if (pathname !== '/catalog') {
      setActiveHash(null);
      return;
    }
    const ids = ['crane', 'drilling', 'special'];
    const TRIGGER_LINE = 100; // px from viewport top (just below the 72px header)
    let raf = 0;
    const compute = () => {
      raf = 0;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= TRIGGER_LINE) current = id;
      }
      setActiveHash(current ? `#${current}` : null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Active-link resolution: catalog anchors light up via scroll-spy; everything
  // else by exact pathname match.
  const isActive = (href: string): boolean => {
    if (pathname === '/catalog' && href.startsWith('/catalog#')) {
      return activeHash !== null && href === `/catalog${activeHash}`;
    }
    return pathname === href;
  };

  return (
    <header
      className="sticky top-0 z-50 h-[60px] lg:h-[72px] transition-shadow duration-300"
      style={{
        background: STEEL.BG,
        boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,0.45)' : 'none',
        borderBottom: `1px solid ${STEEL.BORDER}`,
      }}
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 h-full flex items-center justify-between gap-4">
        {/* Logo — text placeholder for Phase 1. */}
        <Link
          href="/"
          className="flex items-baseline gap-2 text-white shrink-0"
          aria-label="На главную — аренда строительной техники"
        >
          <span className="font-display text-[20px] lg:text-[22px] font-bold uppercase tracking-[0.02em] leading-none">
            Спецтехника
          </span>
          <span
            className="hidden sm:inline-block h-2 w-2 rounded-[1px]"
            style={{ background: ACCENT }}
            aria-hidden="true"
          />
        </Link>

        {/* Desktop nav (lg+) */}
        <nav className="hidden lg:flex items-center gap-x-6 xl:gap-x-7" aria-label="Основная навигация">
          {NAV_LINKS.map(({ href, label }) => (
            <DesktopLink key={href} href={href} label={label} active={isActive(href)} />
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:block shrink-0">
          <ButtonPrimary href="/#request">Оставить заявку</ButtonPrimary>
        </div>

        {/* Mobile/tablet hamburger — 44×44px touch target (WCAG 2.5.5). */}
        <button
          type="button"
          className="lg:hidden flex items-center justify-center w-11 h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
          style={{ color: '#FFFFFF' }}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile/tablet dropdown — full-width navy panel, stacked links + CTA. */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden absolute top-full left-0 right-0"
          style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}` }}
        >
          <nav className="flex flex-col px-4 py-4 gap-1" aria-label="Мобильная навигация">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="py-3 text-[16px] focus-visible:outline-2 focus-visible:outline-[#F5A623]"
                style={{ color: isActive(href) ? NAV_ACTIVE : NAV_DEFAULT, outlineOffset: '2px' }}
              >
                {label}
              </Link>
            ))}
            <div className="mt-4">
              <ButtonPrimary href="/#request" className="w-full">
                Оставить заявку
              </ButtonPrimary>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function DesktopLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className="whitespace-nowrap text-[14px] transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
      style={
        active
          ? { color: NAV_ACTIVE, borderBottom: `2px solid ${ACCENT}`, paddingBottom: '2px' }
          : { color: NAV_DEFAULT, borderBottom: '2px solid transparent', paddingBottom: '2px' }
      }
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.color = NAV_ACTIVE;
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.color = NAV_DEFAULT;
      }}
    >
      {label}
    </Link>
  );
}
