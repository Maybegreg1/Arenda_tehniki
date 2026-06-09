'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

/**
 * Header — sticky site header (UI-SPEC §Header Structure, §Nav Link States).
 *
 * Client component: needs useState (scroll shadow + menu toggle) and useEffect
 * (scroll listener, route-change close, Escape close).
 * Desktop (md+): text logo + four nav links with hover/active states + orange CTA.
 * Mobile (<md): 44px hamburger toggling a full-width navy dropdown with stacked
 * links + CTA; auto-closes on route change (Pitfall 6) and on Escape.
 *
 * Color reservation (UI-SPEC §Color): #F26522 is used ONLY by the CTA button and the
 * active-nav bottom border — no other element uses orange.
 */

const NAV_LINKS = [
  { href: '/', label: 'Главная' },
  { href: '/catalog', label: 'Каталог техники' },
  { href: '/about', label: 'О компании' },
  { href: '/contacts', label: 'Контакты' },
] as const;

// Inter v4 caveat: CSS vars don't resolve in client components — use hardcoded hex.
const NAV_DEFAULT = 'rgba(255,255,255,0.8)';
const NAV_ACTIVE = '#FFFFFF';
const ACCENT = '#F26522';

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Scroll shadow — passive listener for performance (no scroll jank on mobile).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on route change — App Router keeps layout components
  // mounted across soft navigations, so menuOpen would otherwise persist (Pitfall 6).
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

  return (
    <header
      className="sticky top-0 z-50 h-[60px] md:h-[72px] transition-shadow duration-300"
      style={{
        background: '#0F2A47',
        boxShadow: scrolled ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
      }}
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-8 h-full flex items-center justify-between">
        {/* Logo — text placeholder for Phase 1 (UI-SPEC §Header Structure). */}
        <Link
          href="/"
          className="text-[20px] font-bold text-white"
          aria-label="Логотип компании по аренде техники"
        >
          [Логотип]
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-6"
          aria-label="Основная навигация"
        >
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="text-[14px] transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-[#F26522]"
                style={
                  isActive
                    ? {
                        color: NAV_ACTIVE,
                        borderBottom: `2px solid ${ACCENT}`,
                        paddingBottom: '2px',
                        outlineOffset: '2px',
                      }
                    : { color: NAV_DEFAULT, outlineOffset: '2px' }
                }
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = NAV_ACTIVE;
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = NAV_DEFAULT;
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <ButtonPrimary>Оставить заявку</ButtonPrimary>
        </div>

        {/* Mobile hamburger — 44×44px touch target (WCAG 2.5.5). */}
        <button
          type="button"
          className="md:hidden flex items-center justify-center w-11 h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F26522]"
          style={{ color: '#FFFFFF' }}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile dropdown — full-width navy panel, stacked links + CTA. */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden absolute top-full left-0 right-0"
          style={{ background: '#0F2A47' }}
        >
          <nav
            className="flex flex-col px-4 py-4 gap-1"
            aria-label="Мобильная навигация"
          >
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className="py-3 text-[16px] focus-visible:outline-2 focus-visible:outline-[#F26522]"
                  style={{
                    color: isActive ? NAV_ACTIVE : NAV_DEFAULT,
                    outlineOffset: '2px',
                  }}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
            <div className="mt-4">
              <ButtonPrimary className="w-full">Оставить заявку</ButtonPrimary>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
