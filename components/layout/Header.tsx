'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

/**
 * Header — sticky site header (UI-SPEC §Header Structure, §Nav Link States).
 *
 * Client component: needs useState (scroll shadow) and useEffect (scroll listener).
 * Desktop (md+): text logo + four nav links with hover/active states + orange CTA.
 * Mobile interaction (hamburger dropdown) is added in Task 2 of this plan.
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
                className="text-[14px] transition-colors duration-100"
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
          className="md:hidden flex items-center justify-center w-11 h-11"
          style={{ color: '#FFFFFF' }}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}
