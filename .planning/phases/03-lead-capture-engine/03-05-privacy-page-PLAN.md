---
phase: 03-lead-capture-engine
plan: 05
type: execute
wave: 1
depends_on: []
files_modified:
  - app/privacy/page.tsx
autonomous: true
requirements: [LEAD-01, LEAD-02]
user_setup: []

must_haves:
  truths:
    - "Маршрут /privacy открывается и рендерит страницу политики конфиденциальности (D-12)"
    - "Страница содержит 12 разделов структуры 152-ФЗ из источника ms-piter.ru (D-12)"
    - "Реквизиты заказчика оставлены плейсхолдерами [НАЗВАНИЕ КОМПАНИИ]/[ИНН]/[EMAIL]/[ТЕЛЕФОН] (D-12, не выдумывать)"
    - "Раздел про платёжные системы исключён (онлайн-оплаты нет, RESEARCH адаптация D-12)"
    - "Страница имеет уникальные title и meta description (SEO)"
    - "Текст — B2B русский без восклицаний по копирайт-контракту (D-17)"
  artifacts:
    - path: "app/privacy/page.tsx"
      provides: "Статическая RSC-страница политики конфиденциальности 152-ФЗ (D-12)"
      contains: "Политика конфиденциальности"
  key_links:
    - from: "components/forms/LeadForm.tsx (план 03) / CallbackForm.tsx (план 04)"
      to: "app/privacy/page.tsx"
      via: "ссылка согласия href=/privacy ведёт на этот маршрут (D-11)"
      pattern: "/privacy"
---

<objective>
Создать страницу `/privacy` — политику обработки персональных данных по 152-ФЗ (D-12). Это цель
ссылки согласия в обеих формах лид-захвата (D-11), поэтому план поддерживает LEAD-01 (форма заявки)
и LEAD-02 (форма обратного звонка): без этой страницы ссылка согласия в обеих формах ведёт в 404.
Статический серверный компонент по структуре источника ms-piter.ru (12 разделов), адаптированный
под заказчика с плейсхолдерами реквизитов.

Purpose: D-11 (конклюдентное согласие) требует ссылку на политику в обеих формах; D-12 требует создать
страницу в этой фазе. Это shared-зависимость обеих форм-поверхностей (LEAD-01, LEAD-02): без неё
согласие 152-ФЗ под кнопкой ведёт в 404. Реквизиты заказчика — плейсхолдеры (заказчик/юрист заверяют
финал, A5/D-12).
Output: `app/privacy/page.tsx`.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/03-lead-capture-engine/03-UI-SPEC.md
@.planning/phases/01-foundation/01-UI-SPEC.md
@.planning/phases/03-lead-capture-engine/03-PATTERNS.md
@.planning/phases/03-lead-capture-engine/03-RESEARCH.md
@app/catalog/[slug]/page.tsx

<interfaces>
<!-- Паттерн-донор: страница-RSC с metadata. -->

Из app/catalog/[slug]/page.tsx (существует — паттерн):
  export async function generateMetadata(): Promise<Metadata> { return { title, description } }
  export default function Page() { return <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 ..."> ... }
  Breadcrumb/back-link паттерн (Link href="/" + lucide ChevronRight/стрелка).

Privacy — статическая страница: НЕТ 'use client', НЕТ async params, НЕТ данных. Только текст.
Контент-источник структуры: RESEARCH §Политика конфиденциальности /privacy (12 разделов, что заменить).
</interfaces>

<content_source>
<!-- D-12: за основу структура ms-piter.ru/privacy-policy, адаптировать под заказчика. -->
12 разделов (RESEARCH §Политика конфиденциальности):
  1. Общие положения (152-ФЗ, 149-ФЗ)
  2. Оператор персональных данных — [НАЗВАНИЕ КОМПАНИИ], [ИНН], [ЮРИДИЧЕСКИЙ АДРЕС]
  3. Персональные данные, которые мы обрабатываем (ФИО, телефон; cookies/IP при наличии)
  4. Цели обработки (обработка заявок, обратный звонок, предоставление услуг аренды)
  5. Правовые основания (согласие субъекта, исполнение договора, требования законодательства)
  6. Условия обработки и хранения (срок = пока нужно для целей; территория РФ)
  7. Передача третьим лицам — БЕЗ платёжных систем (онлайн-оплаты нет — адаптация D-12)
  8. Cookies
  9. Права субъекта (получение, уточнение, блокировка, удаление, отзыв согласия)
  10. Защита персональных данных
  11. Изменение политики
  12. Контактная информация — [EMAIL ДЛЯ ОБРАЩЕНИЙ], [ТЕЛЕФОН ДЛЯ ОБРАЩЕНИЙ]
⚠ НЕ копировать текст ms-piter.ru дословно (чужая компания) — Claude пишет адаптированный текст в
роли маркетолога/юр-копирайтера (D-17), реквизиты = плейсхолдеры, заказчик заверяет финал.
</content_source>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Страница /privacy — RSC, 12 разделов 152-ФЗ с плейсхолдерами (D-12)</name>
  <files>app/privacy/page.tsx</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§/privacy Page — структура, типографика, цвета, back-link; §Copywriting → /privacy — точные заголовки разделов и плейсхолдеры)
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Политика конфиденциальности /privacy — 12 разделов, что заменить, конклюдентное согласие)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§app/privacy/page.tsx — analog [slug]/page.tsx, metadata export, container, back-link)
    - app/catalog/[slug]/page.tsx (паттерн RSC-страницы: generateMetadata, контейнер, back/breadcrumb-ссылка)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-12 источник и адаптация; D-17 копирайт)
  </read_first>
  <action>
    Создать app/privacy/page.tsx — серверный компонент (НЕТ 'use client', НЕТ async params). Экспортировать
    generateMetadata() → { title: 'Политика конфиденциальности — аренда строительной техники',
    description: 'Политика обработки персональных данных в соответствии с 152-ФЗ.' } (паттерн из
    [slug]/page.tsx). Default export PrivacyPage: <main> с контейнером w-full max-w-[1200px] mx-auto
    px-4 md:px-8, padding-top 48px/32px, padding-bottom 64px/48px; внутренняя prose-обёртка max-w-[800px].
    По UI-SPEC §/privacy Page:
    - Back-link сверху: «← Вернуться на главную» 14px #5A6B7B underline, href="/".
    - h1 «Политика конфиденциальности» 32px/700 #0F2A47 (line-height 1.2).
    - 12 разделов: каждый h2 24px/700 #0F2A47 (mt 32px, mb 16px) с точными заголовками из UI-SPEC
      §Copywriting → /privacy (нумерованные «1. Общие положения» … «12. Контактная информация»), под
      каждым — body 16px/400 line-height 1.7 #1C2B3A; списки disc, padding-left 24px, gap 8px.
    - Текст разделов Claude пишет адаптированно (D-17, роль маркетолога/юр-копирайтера, B2B русский без
      восклицаний), по содержанию разделов из <content_source>. Раздел 7 — БЕЗ платёжных систем.
    - Реквизиты — плейсхолдеры строго в формате UI-SPEC §Copywriting: [НАЗВАНИЕ КОМПАНИИ], [ИНН],
      [ЮРИДИЧЕСКИЙ АДРЕС], [EMAIL ДЛЯ ОБРАЩЕНИЙ], [ТЕЛЕФОН ДЛЯ ОБРАЩЕНИЙ]. НЕ выдумывать реальные данные
      (A5/D-12 — заказчик/юрист заверяют).
    - Ссылки внутри текста (если есть): #0F2A47 underline, hover #F26522 (единственное место с orange-ссылкой
      на /privacy по UI-SPEC). Цвета — статические Tailwind arbitrary классы (серверный компонент,
      Tailwind v4 caveat касается клиентских — здесь статика безопасна).
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <acceptance_criteria>
    - app/privacy/page.tsx существует, экспортирует default-компонент и generateMetadata (источник grep "generateMetadata").
    - Содержит h1 «Политика конфиденциальности» (источник grep).
    - Содержит все 12 нумерованных заголовков разделов «1.»…«12.» (источник: подсчёт совпадений «N. » по UI-SPEC).
    - Содержит плейсхолдеры [НАЗВАНИЕ КОМПАНИИ] и [ИНН] (источник grep — реквизиты не выдуманы, D-12).
    - НЕ содержит слова «оплат» в разделе передачи третьим лицам (источник: платёжные системы исключены, D-12) — либо явно указано, что онлайн-оплаты нет.
    - npm run build проходит; маршрут /privacy собирается как статическая страница.
  </acceptance_criteria>
  <done>Страница /privacy — RSC с 12 разделами 152-ФЗ, плейсхолдерами реквизитов и уникальными meta; цель ссылки согласия (D-11/D-12) для форм LEAD-01/LEAD-02; build зелёный.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| (нет недоверенного ввода) | Статическая страница без форм, параметров и пользовательского ввода |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-13 | Information Disclosure | реальные реквизиты заказчика в публичном репо | mitigate | Реквизиты оставлены плейсхолдерами [...]; реальные данные вписывает заказчик перед публикацией (D-12, Task 1) |
| T-03-14 | Repudiation | юридическая корректность текста согласия/политики | accept | Адаптированный шаблон; финальную версию заверяет заказчик/юрист (A5/D-12); вне технического контроля |
</threat_model>

<verification>
- npx tsc --noEmit и npm run build проходят; /privacy собирается статически.
- 12 разделов 152-ФЗ; реквизиты — плейсхолдеры; платёжные системы исключены.
- Уникальные title/description; back-link на главную; B2B русский без восклицаний (D-17).
</verification>

<success_criteria>
Маршрут /privacy существует и рендерит адаптированную политику 152-ФЗ (D-12) — цель ссылки
конклюдентного согласия в обеих формах лид-захвата (D-11). Поддерживает LEAD-01 (форма заявки) и
LEAD-02 (форма звонка): без этой страницы ссылка согласия под кнопками ведёт в 404. Реквизиты
заказчика оставлены плейсхолдерами для последующего заверения.
</success_criteria>

<output>
Create `.planning/phases/03-lead-capture-engine/03-05-SUMMARY.md` when done
</output>
