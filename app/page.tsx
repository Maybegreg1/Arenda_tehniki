import { ButtonPrimary } from '@/components/ui/ButtonPrimary';

/**
 * Placeholder home page (Phase 1 shell). Confirms the layout container,
 * design tokens, and ButtonPrimary all render end-to-end. Real hero/sections
 * arrive in later phases.
 */
export default function Home() {
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-12 md:py-16">
      <h1 className="text-[40px] md:text-[56px] font-bold leading-[1.15] text-[#0F2A47]">
        Аренда тяжёлой строительной техники
      </h1>
      <p className="mt-4 text-[16px] leading-[1.6] text-[#1C2B3A] max-w-[640px]">
        Краны, буровые установки и спецтехника в аренду с оператором в Западной
        Сибири, Казахстане и Якутии. Содержимое страницы появится на следующих этапах.
      </p>
      <div className="mt-8">
        <ButtonPrimary>Получить расчёт стоимости</ButtonPrimary>
      </div>
    </main>
  );
}
