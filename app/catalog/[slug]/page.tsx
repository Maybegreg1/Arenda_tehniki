/**
 * Equipment detail page — /catalog/[slug]
 *
 * Server Component (no 'use client' — server-safe). Statically pre-rendered
 * for all 6 equipment items via generateStaticParams. Unknown slugs → notFound()
 * (404) — this neutralises T-02-05 (URL slug tampering): arbitrary slugs never
 * render content.
 *
 * Security note (T-02-06): the href passed to ButtonPrimary uses item.slug from
 * the trusted EQUIPMENT dataset, NOT the raw URL param. Reflected injection into
 * the lead-form query string is therefore impossible.
 *
 * Colours are hardcoded hex (Tailwind v4 caveat — CSS vars don't resolve reliably
 * in .tsx files, UI-SPEC §Tailwind v4 Caveat).
 *
 * videoUrl / pdfUrl fields intentionally NOT rendered (D-11 / UI-SPEC §Detail Page).
 */

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { EQUIPMENT, formatPrice } from '@/data/equipment';
import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = { params: Promise<{ slug: string }> };

// ---------------------------------------------------------------------------
// Static generation — pre-render all 6 equipment pages at build time
// ---------------------------------------------------------------------------

export function generateStaticParams(): { slug: string }[] {
  return EQUIPMENT.map((item) => ({ slug: item.slug }));
}

// ---------------------------------------------------------------------------
// Per-unit metadata (SEO groundwork for TECH-01, Phase 5)
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = EQUIPMENT.find((e) => e.slug === slug);
  if (!item) return {};
  return {
    title: `${item.name} — аренда строительной техники`,
    description:
      item.description ??
      `Аренда ${item.name} с оператором по Западной Сибири, Казахстану и Якутии.`,
  };
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function EquipmentDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = EQUIPMENT.find((e) => e.slug === slug);

  // Unknown slug → 404 (T-02-05 mitigation: no content rendered for arbitrary input)
  if (!item) notFound();

  const specEntries = Object.entries(item.specs);

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-12 md:pb-16">
      {/* ------------------------------------------------------------------ */}
      {/* Breadcrumb                                                          */}
      {/* ------------------------------------------------------------------ */}
      <nav aria-label="Хлебные крошки" className="flex items-center gap-2 mb-4">
        <Link
          href="/catalog"
          className="text-[14px] leading-[1.4] transition-colors duration-100 hover:underline"
          style={{ color: '#5A6B7B' }}
        >
          Каталог техники
        </Link>
        <span className="text-[14px] leading-[1.4]" style={{ color: '#5A6B7B' }}>
          /
        </span>
        <span className="text-[14px] leading-[1.4]" style={{ color: '#1C2B3A' }}>
          {item.name}
        </span>
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* Page title                                                          */}
      {/* ------------------------------------------------------------------ */}
      <h1
        className="text-[32px] font-bold leading-[1.2] mb-6"
        style={{ color: '#0F2A47' }}
      >
        {item.name}
      </h1>

      {/* ------------------------------------------------------------------ */}
      {/* Two-column layout: image (55%) | specs (45%) on desktop; stacked on mobile */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8">

        {/* Left column — equipment image */}
        <div className="w-full md:w-[55%] shrink-0">
          <div
            className="relative w-full rounded-[6px] overflow-hidden"
            style={{ aspectRatio: '16 / 9', backgroundColor: '#F4F6F9' }}
          >
            <Image
              src={item.imageSrc}
              alt={`${item.name} — аренда в Западной Сибири`}
              fill
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* Right column — price block + CTA + spec table */}
        <div className="w-full md:w-[45%] md:pl-2">

          {/* Price block */}
          <div className="mb-6">
            <p
              className="text-[14px] leading-[1.4] mb-1"
              style={{ color: '#5A6B7B' }}
            >
              Стоимость аренды
            </p>

            {item.monthlyRateRub !== null ? (
              <p
                className="text-[24px] font-bold leading-[1.25] mb-2"
                style={{ color: '#1C2B3A' }}
              >
                от {formatPrice(item.monthlyRateRub)} ₽/мес
              </p>
            ) : (
              <p
                className="text-[16px] leading-[1.6] mb-2"
                style={{ color: '#5A6B7B' }}
              >
                Цена по запросу
              </p>
            )}

            <p
              className="text-[14px] leading-[1.4] mb-1"
              style={{ color: '#5A6B7B' }}
            >
              Ориентировочная цена, для детального расчёта свяжитесь с нами
            </p>
            <p
              className="text-[14px] leading-[1.4]"
              style={{ color: '#5A6B7B' }}
            >
              Оператор включён · минимальный срок 1 месяц · доставка рассчитывается
              отдельно
            </p>
          </div>

          {/* CTA — T-02-06 mitigation: item.slug (trusted) used, not raw params.slug */}
          <div className="mb-8">
            <ButtonPrimary href={`/#request?equipment=${item.slug}&months=1`}>
              Оставить заявку
            </ButtonPrimary>
          </div>

          {/* Spec table */}
          <div className="rounded-[6px] overflow-hidden mt-2">
            <table className="w-full border-collapse">
              <tbody>
                {specEntries.map(([key, value], index) => (
                  <tr
                    key={key}
                    style={{ backgroundColor: index % 2 === 0 ? '#EEF1F5' : '#FFFFFF' }}
                  >
                    <td
                      className="text-[14px] leading-[1.4] py-3 px-4 w-1/2"
                      style={{ color: '#5A6B7B' }}
                    >
                      {key}
                    </td>
                    <td
                      className="text-[14px] leading-[1.4] py-3 px-4 w-1/2"
                      style={{ color: '#1C2B3A' }}
                    >
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Description — shown only if present */}
          {item.description && (
            <p
              className="text-[16px] leading-[1.6] mt-6"
              style={{ color: '#1C2B3A' }}
            >
              {item.description}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
