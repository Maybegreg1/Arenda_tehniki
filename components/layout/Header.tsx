'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_E164 } from '@/lib/leads/constants';
import { STEEL } from '@/lib/ui/steel';

/**
 * Header — sticky, blurred (stylistics from the СибКран handoff).
 *
 * Left: badge logo + name. Center: nav. Top-right: phone + amber CTA together.
 * Below lg: hamburger → steel panel. Keeps scroll-spy on /catalog so the active
 * category lights up while scrolling.
 *
 * Color reservation: #F5A623 only on the badge dot, CTA and active-nav underline.
 */

const NAV_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/', label: 'Главная' },
  { href: '/catalog#crane', label: 'Краны' },
  { href: '/catalog#drilling', label: 'Буровые' },
  { href: '/catalog#special', label: 'Спецтехника' },
  { href: '/catalog#calculator', label: 'Калькулятор' },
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

  // Scroll shadow / border — passive listener for performance.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on route change (App Router keeps layout mounted).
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

  // Scroll-spy on /catalog — active = last section whose top crossed a trigger
  // line just below the sticky header. rAF-throttled; only on the catalog route.
  useEffect(() => {
    if (pathname !== '/catalog') {
      setActiveHash(null);
      return;
    }
    const ids = ['crane', 'drilling', 'special', 'calculator'];
    const TRIGGER_LINE = 100;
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

  const isActive = (href: string): boolean => {
    if (pathname === '/catalog' && href.startsWith('/catalog#')) {
      return activeHash !== null && href === `/catalog${activeHash}`;
    }
    return pathname === href;
  };

  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: scrolled ? 'rgba(20,22,27,0.9)' : 'rgba(22,24,29,0.72)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: `1px solid ${scrolled ? STEEL.BORDER : 'transparent'}`,
        transition: 'background 300ms, border-color 300ms',
      }}
    >
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center gap-7 px-4 lg:px-6">
        {/* Brand — badge + name (logo still a placeholder pending client) */}
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Спецтехника — на главную">
          <span
            className="grid h-[42px] w-[42px] place-items-center text-[1.05rem] font-semibold"
            style={{
              background: STEEL.SECONDARY,
              border: `1px solid ${STEEL.BORDER}`,
              borderRadius: '10px',
              fontFamily: 'var(--font-plex-mono), monospace',
              letterSpacing: '-0.04em',
              position: 'relative',
            }}
          >
            СТ
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '7px',
                right: '7px',
                width: '7px',
                height: '7px',
                borderRadius: '2px',
                background: ACCENT,
              }}
            />
          </span>
          <span className="leading-none">
            <span className="block text-[1.18rem] font-extrabold tracking-[-0.02em]" style={{ color: STEEL.FG }}>
              Спецтехника
            </span>
            <span
              className="mt-[3px] block text-[0.66rem] uppercase tracking-[0.12em]"
              style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
            >
              аренда техники
            </span>
          </span>
        </Link>

        {/* Desktop nav (lg+) */}
        <nav className="mx-auto hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map(({ href, label }) => (
            <DesktopLink key={href} href={href} label={label} active={isActive(href)} />
          ))}
        </nav>

        {/* Right cluster — phone + CTA together */}
        <div className="ml-auto flex shrink-0 items-center gap-4 lg:ml-0">
          <a
            href={`tel:${CONTACT_PHONE_E164}`}
            className="hidden flex-col items-end leading-[1.15] lg:flex"
            aria-label={`Позвонить ${CONTACT_PHONE_DISPLAY}`}
          >
            <span className="text-[1.02rem] font-bold tracking-[0.01em]" style={{ color: STEEL.FG }}>
              {CONTACT_PHONE_DISPLAY}
            </span>
            <span
              className="text-[0.64rem] uppercase tracking-[0.06em]"
              style={{ color: STEEL.MUTED, fontFamily: 'var(--font-plex-mono), monospace' }}
            >
              звонок · whatsapp
            </span>
          </a>
          <div className="hidden lg:block">
            <ButtonPrimary href="/#request">Оставить заявку</ButtonPrimary>
          </div>

          {/* Mobile/tablet hamburger — 44×44px touch target (WCAG 2.5.5). */}
          <button
            type="button"
            className="grid h-11 w-11 place-items-center lg:hidden"
            style={{ background: STEEL.SECONDARY, border: `1px solid ${STEEL.BORDER}`, borderRadius: '10px', color: STEEL.FG }}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile/tablet dropdown */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden"
          style={{ background: STEEL.CARD, borderTop: `1px solid ${STEEL.BORDER}` }}
        >
          <nav className="flex flex-col" aria-label="Мобильная навигация">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="px-4 py-4 text-[16px] font-semibold focus-visible:outline-2 focus-visible:outline-[#F5A623]"
                style={{ color: isActive(href) ? NAV_ACTIVE : NAV_DEFAULT, borderBottom: `1px solid ${STEEL.BORDER}` }}
              >
                {label}
              </Link>
            ))}
            <a
              href={`tel:${CONTACT_PHONE_E164}`}
              className="px-4 py-4 text-[16px] font-bold"
              style={{ color: STEEL.FG }}
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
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
      className="whitespace-nowrap py-1 text-[0.95rem] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
      style={
        active
          ? { color: NAV_ACTIVE, borderBottom: `2px solid ${ACCENT}` }
          : { color: NAV_DEFAULT, borderBottom: '2px solid transparent' }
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
