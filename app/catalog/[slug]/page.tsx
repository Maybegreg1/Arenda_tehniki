/**
 * Equipment detail page — /catalog/[slug] (Phase 2 redesign).
 *
 * Server Component. Statically pre-rendered for all 6 units via generateStaticParams.
 * Unknown slugs → notFound() (T-02-05). CTA href uses item.slug from the trusted
 * EQUIPMENT dataset, never the raw URL param (T-02-06).
 *
 * Layout: image + description (left), navy price/CTA panel + spec table (right) —
 * panel mirrors the calculator's instrument-panel language. Colours hardcoded hex
 * (Tailwind v4 caveat). videoUrl / pdfUrl intentionally NOT rendered (D-11).
 */

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';

import { EQUIPMENT, formatPrice, buildRequestHref, type EquipmentType } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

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

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-14 md:pb-20">
      {/* Breadcrumb */}
      <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 mb-6 text-[13px]">
        <Link href="/catalog" className="transition-colors hover:text-[#F26522]" style={{ color: '#5A6B7B' }}>
          Каталог техники
        </Link>
        <ChevronRight size={14} style={{ color: '#B0BEC5' }} aria-hidden="true" />
        <span style={{ color: '#1C2B3A' }}>{item.name}</span>
      </nav>

      {/* Заголовок */}
      <div className="mb-7">
        <span className="font-display inline-block text-[12px] font-semibold uppercase tracking-[0.1em] px-2.5 py-1 rounded-[4px] mb-3" style={{ background: '#0F2A47', color: '#FFFFFF' }}>
          {TYPE_LABEL[item.type]}
        </span>
        <h1 className="font-display text-[clamp(28px,5vw,46px)] font-bold leading-[1.04] text-[#0F2A47] text-balance">
          {item.name}
        </h1>
        <p className="text-[15px] mt-2" style={{ color: '#5A6B7B' }}>{item.keySpec}</p>
      </div>

      {/* Контент */}
      <div className="grid gap-6 md:gap-8 lg:grid-cols-[1.15fr_0.85fr] items-start">
        {/* Левая колонка — фото + описание */}
        <div>
          <div className="relative w-full rounded-[14px] overflow-hidden" style={{ aspectRatio: '4 / 3', background: '#0F2A47' }}>
            <Image
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              priority
            />
          </div>

          {item.description && (
            <p className="text-[16px] leading-[1.7] mt-6 max-w-[68ch]" style={{ color: '#1C2B3A' }}>
              {item.description}
            </p>
          )}
        </div>

        {/* Правая колонка — navy price/CTA панель + таблица характеристик */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-[88px]">
          {/* Price / CTA panel */}
          <div className="relative overflow-hidden rounded-[14px] p-6" style={{ background: '#0A1F38', border: '1px solid #24486B' }}>
            <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <p className="text-[12px] font-medium uppercase tracking-[0.1em] mb-2" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Стоимость аренды
              </p>

              {hasPrice ? (
                <p className="flex items-baseline gap-2">
                  <span className="text-[14px]" style={{ color: 'rgba(255,255,255,0.6)' }}>от</span>
                  <span className="font-display text-[clamp(34px,5vw,44px)] font-bold leading-none text-white tnum">
                    {formatPrice(item.monthlyRateRub as number)}
                  </span>
                  <span className="text-[16px] font-medium text-[#F26522]">₽/мес</span>
                </p>
              ) : (
                <p className="font-display text-[28px] font-semibold leading-tight text-white">Цена по запросу</p>
              )}

              <p className="text-[12.5px] leading-[1.5] mt-3 mb-5" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Ориентировочная цена. Аренда от&nbsp;1&nbsp;месяца, доставка рассчитывается отдельно.
              </p>

              <div className="flex flex-col gap-2.5">
                <ButtonPrimary href={buildRequestHref(item.slug, 1)} className="w-full">
                  Оставить заявку
                </ButtonPrimary>
                <Link
                  href="/catalog#calculator"
                  className="w-full h-12 md:h-[52px] px-6 rounded-[6px] text-[15px] font-semibold inline-flex items-center justify-center transition-colors"
                  style={{ color: '#FFFFFF', border: '1px solid #24486B' }}
                >
                  Рассчитать срок аренды
                </Link>
              </div>
            </div>
          </div>

          {/* Spec table */}
          <div className="rounded-[14px] overflow-hidden border border-[#E2E8F0] bg-white">
            <p className="font-display text-[14px] font-semibold uppercase tracking-[0.06em] px-5 py-3.5 text-[#0F2A47]" style={{ borderBottom: '1px solid #E2E8F0' }}>
              Характеристики
            </p>
            <dl>
              {specEntries.map(([key, value], index) => (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-4 px-5 py-3 text-[14px]"
                  style={{ borderTop: index === 0 ? 'none' : '1px solid #EEF1F5' }}
                >
                  <dt style={{ color: '#5A6B7B' }}>{key}</dt>
                  <dd className="text-right font-medium" style={{ color: '#1C2B3A' }}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </main>
  );
}
