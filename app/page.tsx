import { HeroDark } from '@/components/home/HeroDark';
import { TrustStats } from '@/components/home/TrustStats';
import { CatalogTeaser } from '@/components/home/CatalogTeaser';
import { TermsDark } from '@/components/home/TermsDark';
import { GeographyDark } from '@/components/home/GeographyDark';
import { LeadSectionDark } from '@/components/home/LeadSectionDark';
import { MobileCallBar } from '@/components/home/MobileCallBar';

/**
 * Главная (Phase 5 PoC) — тёмный индустриальный дизайн «steel + hi-vis»
 * (перенос направления из v0, наш бэкенд сохранён).
 *
 * Порядок: Hero → доверие (TRUST-01) → каталог-превью → условия (INFO-01)
 *   → #request (питч + НАША форма) → #contacts (география + контакты, INFO-02/03).
 * Якоря #request и #contacts сохранены — ссылки хедера/футера работают.
 *
 * Каталог/калькулятор/detail пока остаются в светлой теме (тёмная только главная).
 */

export default function Home() {
  return (
    <>
      <HeroDark />
      <TrustStats />
      <CatalogTeaser />
      <TermsDark />
      <LeadSectionDark />
      <GeographyDark />
      <MobileCallBar />
    </>
  );
}
