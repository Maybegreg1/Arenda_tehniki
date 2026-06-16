/**
 * Equipment detail page — /catalog/[slug] (Phase 5 — тёмная тема «steel + hi-vis»).
 *
 * Server Component. Statically pre-rendered for all 6 units via generateStaticParams.
 * Unknown slugs → notFound() (T-02-05). CTA href uses item.slug from the trusted
 * EQUIPMENT dataset, never the raw URL param (T-02-06).
 *
 * Layout: image + description (left), dark price/CTA panel + spec table (right).
 * Colours hardcoded hex via STEEL (Tailwind v4 caveat). videoUrl / pdfUrl
 * intentionally NOT rendered (D-11).
 */

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';

import { EQUIPMENT, formatPrice, buildRequestHref, type EquipmentType } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { STEEL } from '@/lib/ui/steel';

type Props = { params: Promise<{ slug: string }> };

const TYPE_LABEL: Record<EquipmentType, string> = {
  crane: 'Кран',
  drilling: 'Буровая установка',
  special: 'Спецтехника',
};

export function generateStaticParams(): { slug: string }[] {
  return EQUIPMENT.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = EQUIPMENT.find((e) => e.slug === slug);
  if (!item) return {};
  return {
    title: `${item.name} — аренда строительной техники`,
    description:
      item.description ??
      `Аренда ${item.name} по Западной Сибири, Казахстану и Якутии.`,
  };
}

export default async function EquipmentDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = EQUIPMENT.find((e) => e.slug === slug);

  if (!item) notFound();

  const specEntries = Object.entries(item.specs);
  const hasPrice = item.monthlyRateRub !== null;
  const isStudio = item.photoStyle === 'studio';

  return (
    <main className="w-full max-w-[1400px] mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-14 md:pb-20">
      {/* Breadcrumb */}
      <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 mb-6 text-[13px]">
        <Link href="/catalog" className="transition-colors hover:text-[#F5A623]" style={{ color: STEEL.MUTED }}>
          Каталог техники
        </Link>
        <ChevronRight size={14} style={{ color: STEEL.FAINT }} aria-hidden="true" />
        <span style={{ color: STEEL.FG }}>{item.name}</span>
      </nav>

      {/* Заголовок */}
      <div className="mb-7">
        <span className="font-display inline-block text-[12px] font-semibold uppercase tracking-[0.1em] px-2.5 py-1 mb-3" style={{ background: STEEL.SECONDARY, color: STEEL.FG }}>
          {TYPE_LABEL[item.type]}
        </span>
        <h1 className="font-display text-[clamp(28px,5vw,46px)] font-extrabold leading-[1.05] tracking-[-0.02em] text-balance" style={{ color: STEEL.FG }}>
          {item.name}
        </h1>
        <p className="text-[15px] mt-2" style={{ color: STEEL.MUTED }}>{item.keySpec}</p>
      </div>

      {/* Контент */}
      <div className="grid gap-6 md:gap-8 lg:grid-cols-[1.15fr_0.85fr] items-start">
        {/* Левая колонка — фото + описание */}
        <div>
          <div
            className="relative w-full overflow-hidden"
            style={{
              aspectRatio: '4 / 3',
              background: isStudio ? 'linear-gradient(160deg, #FAFBFC 0%, #E7EBF0 100%)' : STEEL.STEEL,
              border: `1px solid ${STEEL.BORDER}`,
            }}
          >
            <Image
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className={isStudio ? 'object-contain p-8' : 'object-cover'}
              style={isStudio ? undefined : { filter: 'saturate(0.9) brightness(0.9) contrast(1.02)' }}
              priority
            />
            {!isStudio && (
              <span
                className="pointer-events-none absolute inset-0"
                style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)' }}
                aria-hidden="true"
              />
            )}
          </div>

          {item.description && (
            <p className="text-[16px] leading-[1.7] mt-6 max-w-[68ch]" style={{ color: STEEL.MUTED }}>
              {item.description}
            </p>
          )}
        </div>

        {/* Правая колонка — тёмная price/CTA панель + таблица характеристик */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-[88px]">
          {/* Price / CTA panel */}
          <div className="relative overflow-hidden p-6" style={{ background: STEEL.SECONDARY, border: `1px solid ${STEEL.BORDER}` }}>
            <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative">
              <p className="text-[12px] font-medium uppercase tracking-[0.1em] mb-2" style={{ color: STEEL.MUTED }}>
                Стоимость аренды
              </p>

              {hasPrice ? (
                <p className="flex items-baseline gap-2">
                  <span className="text-[14px]" style={{ color: STEEL.MUTED }}>от</span>
                  <span className="font-display text-[clamp(34px,5vw,44px)] font-bold leading-none tnum" style={{ color: STEEL.FG }}>
                    {formatPrice(item.monthlyRateRub as number)}
                  </span>
                  <span className="text-[16px] font-medium" style={{ color: STEEL.AMBER }}>₽/мес</span>
                </p>
              ) : (
                <p className="font-display text-[28px] font-semibold leading-tight" style={{ color: STEEL.FG }}>Цена по запросу</p>
              )}

              <p className="text-[12.5px] leading-[1.5] mt-3 mb-5" style={{ color: STEEL.MUTED }}>
                Ориентировочная цена. Аренда от&nbsp;1&nbsp;месяца, доставка рассчитывается отдельно.
              </p>

              <div className="flex flex-col gap-2.5">
                <ButtonPrimary href={buildRequestHref(item.slug, 1)} className="w-full">
                  Оставить заявку
                </ButtonPrimary>
                <Link
                  href="/catalog#calculator"
                  className="font-display w-full h-12 px-6 text-[15px] font-semibold inline-flex items-center justify-center rounded-[11px] transition-colors"
                  style={{ color: STEEL.FG, background: STEEL.SECONDARY, border: `1px solid ${STEEL.BORDER}` }}
                >
                  Рассчитать срок аренды
                </Link>
              </div>
            </div>
          </div>

          {/* Spec table */}
          <div className="overflow-hidden" style={{ border: `1px solid ${STEEL.BORDER}`, background: STEEL.CARD }}>
            <p className="font-display text-[14px] font-semibold uppercase tracking-[0.06em] px-5 py-3.5" style={{ color: STEEL.FG, borderBottom: `1px solid ${STEEL.BORDER}` }}>
              Характеристики
            </p>
            <dl>
              {specEntries.map(([key, value], index) => (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-4 px-5 py-3 text-[14px]"
                  style={{ borderTop: index === 0 ? 'none' : `1px solid ${STEEL.BORDER}` }}
                >
                  <dt style={{ color: STEEL.MUTED }}>{key}</dt>
                  <dd className="text-right font-medium" style={{ color: STEEL.FG }}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </main>
  );
}
