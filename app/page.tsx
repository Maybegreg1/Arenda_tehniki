import { HeroDark } from '@/components/home/HeroDark';
import { StatsStrip } from '@/components/home/StatsStrip';
import { TrustStats } from '@/components/home/TrustStats';
import { CatalogTeaser } from '@/components/home/CatalogTeaser';
import { TermsDark } from '@/components/home/TermsDark';
import { GeographyDark } from '@/components/home/GeographyDark';
import { FaqAccordion } from '@/components/home/FaqAccordion';
import { LeadSectionDark } from '@/components/home/LeadSectionDark';
import { MobileCallBar } from '@/components/home/MobileCallBar';

/**
 * Главная — тёмный «engineered» дизайн (стилистика дизайн-хэндофа «СибКран»,
 * наложена на наш бэкенд: Server Action submitLead, honeypot, 152-ФЗ).
 *
 * Порядок: Hero (+ карточка-заявка) → показатели → почему мы → каталог-превью
 *   → условия (4 шага) → география+контакты (#contacts) → FAQ → #request (НАША форма).
 * Якоря #request и #contacts сохранены — ссылки хедера/футера работают.
 */

export default function Home() {
  return (
    <>
      <HeroDark />
      <StatsStrip />
      <TrustStats />
      <CatalogTeaser />
      <TermsDark />
      <GeographyDark />
      <FaqAccordion />
      {/* Сигнальная (оградительная) лента — разделитель перед финальной заявкой */}
      <div className="hivis-stripe h-3 w-full" aria-hidden="true" />
      <LeadSectionDark />
      <MobileCallBar />
    </>
  );
}
