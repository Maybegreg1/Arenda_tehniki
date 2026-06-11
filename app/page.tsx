import { ButtonPrimary } from '@/components/ui/ButtonPrimary';
import { ButtonSecondary } from '@/components/ui/ButtonSecondary';

/**
 * Home hero (Phase 1 shell, Phase 2 copy + type pass). Full home sections arrive in
 * later phases; this confirms the layout container, tokens, type system, and CTAs.
 */
export default function Home() {
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-16 md:py-24">
      <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F26522]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F26522]" aria-hidden="true" />
        Аренда спецтехники · работа по СНГ
      </span>
      <h1 className="font-display text-[clamp(36px,7vw,68px)] font-bold leading-[1.02] text-[#0F2A47] mt-4 max-w-[16ch] text-balance">
        Тяжёлая строительная техника в аренду
      </h1>
      <p className="mt-5 text-[17px] leading-[1.6] text-[#1C2B3A] max-w-[60ch]">
        Гусеничные краны, буровые установки и спецтехника для промышленного и
        инфраструктурного строительства по Западной Сибири, Казахстану и Якутии.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonPrimary href="/#request">Получить расчёт стоимости</ButtonPrimary>
        <ButtonSecondary href="/catalog">Смотреть каталог</ButtonSecondary>
      </div>
    </main>
  );
}
