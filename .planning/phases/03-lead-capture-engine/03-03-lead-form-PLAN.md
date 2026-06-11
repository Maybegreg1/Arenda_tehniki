---
phase: 03-lead-capture-engine
plan: 03
type: execute
wave: 3
depends_on: ["03-02-channel-fanout"]
files_modified:
  - components/forms/LeadForm.tsx
  - components/forms/CalculatorBanner.tsx
  - components/forms/FormSuccess.tsx
  - components/forms/FormError.tsx
  - app/page.tsx
autonomous: false
requirements: [LEAD-01]
user_setup: []

must_haves:
  truths:
    - "Посетитель видит на главной секцию #request с формой заявки: имя+телефон+комментарий (LEAD-01)"
    - "Имя и телефон обязательны, комментарий необязателен (LEAD-01)"
    - "При переходе из калькулятора (?equipment=&months=) над формой показан read-only баннер расчёта (D-06)"
    - "Невалидный/отсутствующий equipment slug → форма без баннера (D-06, паттерн T-02-06)"
    - "Контекст калькулятора (техника/срок/стоимость/страница-источник) уходит скрытыми полями в Server Action (D-07)"
    - "После успешной отправки форма заменяется сообщением «Свяжемся в течение рабочего дня» (D-03)"
    - "При полном сбое каналов показан inline-блок с телефоном +7 993 290-16-11, форма доступна для повтора (D-05)"
    - "Поле телефона — свободный ввод без маски (нормализация на сервере, D-08)"
    - "В форме НЕТ поля «без оператора» — при необходимости клиент пишет в комментарии (D-10)"
    - "Honeypot-поле website присутствует, sr-only, вне tab-порядка (D-09, LEAD-04)"
    - "Под кнопкой — текст согласия 152-ФЗ со ссылкой на /privacy, без чекбокса (D-11)"
  artifacts:
    - path: "components/forms/LeadForm.tsx"
      provides: "Полная форма заявки на useActionState + submitLead (LEAD-01, D-01)"
      contains: "useActionState"
    - path: "components/forms/CalculatorBanner.tsx"
      provides: "Read-only баннер предзаполнения из URLSearchParams, валидация slug по EQUIPMENT (D-06)"
      contains: "EQUIPMENT.find"
    - path: "components/forms/FormSuccess.tsx"
      provides: "Состояние успеха «Заявка принята / Свяжемся в течение рабочего дня» (D-03)"
      contains: "Свяжемся в течение рабочего дня"
    - path: "components/forms/FormError.tsx"
      provides: "Inline-состояние полного сбоя с телефоном-fallback (D-05)"
      contains: "290-16-11"
    - path: "app/page.tsx"
      provides: "Секция #request с LeadForm под hero (LEAD-01, D-01)"
      contains: "id=\"request\""
  key_links:
    - from: "components/forms/LeadForm.tsx"
      to: "app/actions/submitLead.ts"
      via: "useActionState(submitLead, initialState)"
      pattern: "useActionState\\(submitLead"
    - from: "components/forms/CalculatorBanner.tsx"
      to: "data/equipment.ts"
      via: "EQUIPMENT.find по slug из URLSearchParams (T-02-06)"
      pattern: "EQUIPMENT\\.find"
    - from: "app/page.tsx"
      to: "components/forms/LeadForm.tsx"
      via: "рендер LeadForm в секции id=request"
      pattern: "LeadForm"
---

<objective>
Построить поверхность полной формы заявки на главной: секция #request с `LeadForm` (имя+телефон+
комментарий, LEAD-01), read-only баннер предзаполнения из калькулятора (D-06), состояния успеха (D-03)
и полного сбоя (D-05), honeypot+согласие 152-ФЗ (D-09/D-11). Форма подключается к Server Action
`submitLead` из Wave 2 через `useActionState`.

Purpose: Это главная конверсионная поверхность проекта (core value — «оставить заявку»). Форма
закрывает LEAD-01 и принимает контекст калькулятора из Фазы 2 (контракт buildRequestHref).
Output: `components/forms/{LeadForm,CalculatorBanner,FormSuccess,FormError}.tsx`, секция #request в `app/page.tsx`.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/03-lead-capture-engine/03-UI-SPEC.md
@.planning/phases/01-foundation/01-UI-SPEC.md
@.planning/phases/03-lead-capture-engine/03-PATTERNS.md
@.planning/phases/03-lead-capture-engine/03-02-SUMMARY.md
@components/catalog/Calculator.tsx
@components/ui/ButtonPrimary.tsx
@app/page.tsx
@data/equipment.ts

<interfaces>
<!-- Контракты из Wave 2 (план 02) и существующего кода. Импортировать напрямую. -->

Из app/actions/submitLead.ts (план 02):
  submitLead(prevState: FormState, formData: FormData): Promise<FormState>  // 'use server'
  FormState = { status:'idle' } | { status:'success' } | { status:'error'; message:string }
            | { status:'validation'; errors:Record<string,string[]> }

Из data/equipment.ts (существует, НЕ менять):
  EQUIPMENT (as const satisfies Equipment[]); каждый item: { slug, name, monthlyRateRub: number|null, ... }
  formatPrice(rub: number): string  // "350 000" с неразрывным пробелом, без префиксов
  buildRequestHref(slug, months): string  // НЕ нужен здесь (форма уже на #request)

Из components/ui/ButtonPrimary.tsx (существует, переиспользовать):
  <ButtonPrimary type="submit" disabled={pending}>...</ButtonPrimary>  // или href-вариант (здесь type=submit)

React 19: import { useActionState } from 'react' (НЕ useFormState из react-dom — устарело).
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: CalculatorBanner + FormSuccess + FormError (вспомогательные компоненты формы)</name>
  <files>components/forms/CalculatorBanner.tsx, components/forms/FormSuccess.tsx, components/forms/FormError.tsx</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§CalculatorBanner; §FormSuccess; §Form Error State — точные цвета/размеры/копирайт)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§CalculatorBanner — useEffect + URLSearchParams + EQUIPMENT.find; §FormSuccess; §Tailwind v4 inline-hex)
    - components/catalog/Calculator.tsx (паттерн чтения EQUIPMENT, formatPrice, inline-hex цвета, 'use client')
    - data/equipment.ts (EQUIPMENT, formatPrice — для баннера)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-06 баннер read-only; D-03 текст успеха; D-05 текст сбоя + телефон)
  </read_first>
  <action>
    CalculatorBanner.tsx ('use client'): на mount читать new URLSearchParams(window.location.search),
    взять equipment (slug) и months; item = EQUIPMENT.find(e => e.slug === slug) ?? null (T-02-06 —
    доверенный датасет, не сырой param); months валиден если целое > 0. Если !item || !months → return
    null (форма без баннера, D-06). Иначе рендер баннера по UI-SPEC §CalculatorBanner: контейнер bg
    #F4F6F9, border 1px #E2E8F0, border-left 3px #0F2A47 (navy, не orange), radius 6px, padding 8px 16px,
    mb 24px; иконка lucide <Calculator> 16px #5A6B7B; текст «Ваш расчёт: {item.name} · {N} мес. · от
    {formatPrice(monthlyRateRub)} ₽/мес» (если monthlyRateRub null — «Цена по запросу» без «от/₽/мес»);
    справа ссылка «изменить» href="/catalog#calculator", aria-label «Изменить параметры расчёта в
    калькуляторе». Компонент ТАКЖЕ должен отрендерить скрытые поля для Server Action (D-07) —
    предоставить их так, чтобы LeadForm включил их в <form>: либо вернуть скрытые input'ы как часть
    разметки внутри формы, либо экспонировать значения; решение — рендерить внутри LeadForm (см. Task 2),
    поэтому CalculatorBanner экспортирует и визуальный баннер, и (через тот же компонент или хелпер)
    скрытые поля equipment/months/estimatedCost. Использовать inline-hex (Tailwind v4 caveat).
    FormSuccess.tsx ('use client' не обязателен — чистый дисплей, но если используется reset-колбэк —
    'use client'): по UI-SPEC §FormSuccess — контейнер bg #F0FDF4, border 1px #BBF7D0, radius 6px,
    padding 32px/24px; иконка lucide <CircleCheck> 32px #166534; h-текст «Заявка принята» 24px/700 #166534;
    body «Свяжемся в течение рабочего дня.» 16px/400 #1C2B3A (D-03); опц. reset-ссылка «Отправить ещё
    одну заявку». Принимать props { heading, body, onReset? } чтобы переиспользовать в модалке (план 04)
    с другим heading — но дефолты под полную форму. aria-live="polite".
    FormError.tsx ('use client' не обязателен): по UI-SPEC §Form Error State — контейнер bg #FEF2F2,
    border 1px #FECACA, radius 6px, padding 16px, role="alert"; иконка lucide <AlertCircle> 20px #DC2626;
    heading «Не удалось отправить заявку» 14px/700 #DC2626; body «Позвоните нам напрямую: » + ссылка
    <a href="tel:+79932901611">+7 993 290-16-11</a> (D-05). Это inline-блок (не замена формы).
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - CalculatorBanner.tsx содержит EQUIPMENT.find (валидация slug, T-02-06) и возвращает null при невалидном slug/months (источник grep "return null").
    - CalculatorBanner использует inline-hex (style={{...}}), не bg-[--var] (Tailwind v4 caveat; источник: отсутствие `[--` в файле).
    - FormSuccess.tsx содержит строку «Свяжемся в течение рабочего дня» (D-03).
    - FormError.tsx содержит «290-16-11» и href="tel:+79932901611" (D-05).
    - npx tsc --noEmit без ошибок.
  </acceptance_criteria>
  <done>Три вспомогательных компонента готовы по UI-SPEC; баннер валидирует slug по датасету; тексты успеха/сбоя точны.</done>
</task>

<task type="auto">
  <name>Task 2: LeadForm — полная форма на useActionState + submitLead (LEAD-01)</name>
  <files>components/forms/LeadForm.tsx</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§LeadForm — поля, контракты инпутов, honeypot, hidden formType, submit pending, inline-ошибки, согласие; §Copywriting Contract → #request Section; §Error States — точные тексты ошибок)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§LeadForm — 'use client' + useActionState + import submitLead; input inline-hex onFocus/onBlur; honeypot; disabled submit; §Shared Patterns focus ring, path alias)
    - components/catalog/Calculator.tsx (input onFocus/onBlur паттерн, inline-hex константы, disabled-кнопка)
    - components/ui/ButtonPrimary.tsx (переиспользовать как submit, pending=disabled)
    - app/actions/submitLead.ts (план 02 — submitLead, FormState; импорт через @/)
    - components/forms/CalculatorBanner.tsx, FormSuccess.tsx, FormError.tsx (Task 1)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-07 скрытые поля; D-08 свободный телефон; D-09 honeypot; D-11 согласие; D-10 НЕТ поля оператора)
  </read_first>
  <action>
    LeadForm.tsx ('use client'): import { useActionState } from 'react'; import { submitLead } from
    '@/app/actions/submitLead'; const [state, action, pending] = useActionState(submitLead, { status:'idle' }).
    Если state.status==='success' → рендер <FormSuccess /> (heading «Заявка принята», body «Свяжемся в
    течение рабочего дня.») вместо формы. Иначе <form action={action}>:
    - CalculatorBanner сверху (рендерит баннер + скрытые поля equipment/months/estimatedCost по D-06/D-07).
    - Honeypot: <input type="text" name="website" className="sr-only" tabIndex={-1} aria-hidden="true"
      autoComplete="off" /> (D-09).
    - <input type="hidden" name="formType" value="заявка" /> (D-01 дискриминатор).
    - <input type="hidden" name="sourcePage" /> — значение document.location.pathname через useEffect
      (UI-SPEC §Source Page Tracking, D-07); дефолт "/".
    - Поле «Ваше имя»: label 14px #5A6B7B; input type=text name=name autoComplete=given-name required
      maxLength=100, placeholder «Иван Петров». Поле «Телефон»: type=tel name=phone autoComplete=tel
      inputMode=tel required, placeholder «+7 (913) 000-00-00», БЕЗ маски (D-08 — свободный ввод).
      Поле «Комментарий» (опц.): <textarea> name=comment rows=4 maxLength=500 resize:vertical,
      placeholder из UI-SPEC. НЕТ поля «без оператора» (D-10) — при необходимости клиент пишет в комментарии.
    - Контракт инпута по UI-SPEC §LeadForm: height 48px, bg #FFFFFF, border 1px #B0BEC5, hover border
      #0F2A47, focus border #0F2A47 + outline 2px #F26522 offset 2px (через onFocus/onBlur — Tailwind v4
      caveat), error border #DC2626, radius 6px, padding 0 16px. Desktop: имя+телефон в 2 колонки
      (50/50, gap 16px), комментарий full-width; mobile single column.
    - Inline-ошибки: при state.status==='validation' под полем <p role="alert"> 14px #DC2626 текст
      state.errors[field]?.[0]; aria-describedby связывает input с id ошибки (UI-SPEC §Accessibility).
      Точные строки совпадают с §Error States: пустое имя «Укажите имя», имя <2 «Имя должно содержать
      не менее 2 символов», пустой телефон «Укажите телефон», невалидный телефон «Введите корректный
      номер телефона (РФ или Казахстан)», длинный комментарий «Комментарий не должен превышать 500 символов».
    - Submit: <ButtonPrimary type="submit" disabled={pending}> «Отправить заявку» (idle) / «Отправляем...»
      (pending); pending-bg #8899AA, aria-busy. Full-width на mobile.
    - При state.status==='error' → <FormError /> (inline над/у кнопки, форма остаётся, D-05).
    - Согласие (D-11) под кнопкой mt 16px: <p> 14px #5A6B7B «Нажимая «Отправить заявку», вы соглашаетесь
      с обработкой персональных данных в соответствии с <a href="/privacy">Политикой конфиденциальности</a>.»
      ссылка underline #5A6B7B hover #1C2B3A. Точный текст — UI-SPEC §Copywriting.
    Все цвета — hardcoded hex (Tailwind v4 caveat). Все тексты — из UI-SPEC §Copywriting (без восклицаний).
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <acceptance_criteria>
    - LeadForm.tsx первая строка 'use client'; содержит useActionState(submitLead (источник grep).
    - Присутствуют honeypot input name="website" sr-only tabIndex={-1} и hidden name="formType" value="заявка" (источник grep).
    - НЕТ поля/лейбла про «оператора» (D-10; источник: отсутствие "оператор" в файле).
    - Поле phone — type=tel без атрибута pattern/маски (D-08; источник: нет маскирующей библиотеки/pattern).
    - Текст согласия со ссылкой href="/privacy" присутствует (D-11; источник grep "/privacy").
    - npx tsc --noEmit и npm run build проходят без ошибок.
  </acceptance_criteria>
  <done>Полная форма заявки на useActionState подключена к submitLead; honeypot, согласие, состояния успеха/сбоя/валидации, скрытые поля контекста — по UI-SPEC; build зелёный.</done>
</task>

<task type="auto">
  <name>Task 3: Секция #request с LeadForm в app/page.tsx (LEAD-01, D-01)</name>
  <files>app/page.tsx</files>
  <read_first>
    - app/page.tsx (текущий home hero — добавить секцию #request под main, не ломая hero)
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§#request Section — bg #0F2A47, padding, heading «Оставить заявку», subheading, two-column layout, scroll-anchor)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§Scroll-anchor for section with ID; §Container class; globals.css scroll-margin-top 96px)
    - components/forms/LeadForm.tsx (Task 2 — встроить в секцию)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-01 секция #request на главной; контракт buildRequestHref ведёт сюда)
  </read_first>
  <action>
    Добавить в app/page.tsx секцию <section id="request" className="scroll-anchor ..." aria-label="Форма
    заявки"> ниже существующего hero <main> (hero не трогать по содержанию). По UI-SPEC §#request Section:
    фон #0F2A47 (тёмный navy — визуальное отделение от hero), padding 64px desktop / 48px mobile
    vertical; внутренний контейнер w-full max-w-[1200px] mx-auto px-4 md:px-8; h2 «Оставить заявку»
    24px/700 #FFFFFF mb 4px; подзаголовок «Опишите задачу — перезвоним в течение рабочего дня»
    16px/400 rgba(255,255,255,0.75) mb 32px. Layout: desktop two-column — form card слева (55%),
    место под trust/контакт справа (45%, gap 48px) — правую колонку можно оставить пустой
    плейсхолдер-блоком (контент доверия — Фаза 4), форма обязательна; mobile single column.
    Form card: bg #FFFFFF, border 1px #E2E8F0, radius 6px, padding 32px/24px — обёртка вокруг <LeadForm/>.
    Класс scroll-anchor уже даёт scroll-margin-top 96px (globals.css) — Header скроллит сюда по /#request.
    Поскольку LeadForm — client component, секция остаётся в серверном app/page.tsx (граница 'use client'
    внутри LeadForm). Тексты — из UI-SPEC §Copywriting.
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <acceptance_criteria>
    - app/page.tsx содержит <section id="request" и className включает scroll-anchor (источник grep).
    - Секция рендерит <LeadForm /> (источник grep "LeadForm").
    - Существующий hero (h1 «Тяжёлая строительная техника в аренду») сохранён (источник: строка не удалена).
    - h2 «Оставить заявку» присутствует (UI-SPEC §Copywriting).
    - npx tsc --noEmit и npm run build проходят.
  </acceptance_criteria>
  <done>Секция #request с полной формой добавлена на главную; якорь и scroll-offset работают; hero сохранён; build зелёный.</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 4: Визуальная проверка формы заявки и предзаполнения из калькулятора</name>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§#request Section; §LeadForm; §CalculatorBanner; §Success/Error States — эталон визуала)
  </read_first>
  <what-built>
    Секция #request на главной с полной формой заявки (имя+телефон+комментарий, LEAD-01), read-only
    баннер предзаполнения из калькулятора (D-06), состояния успеха (D-03) и полного сбоя (D-05),
    honeypot и согласие 152-ФЗ (D-09/D-11). Без реальных кредов каналов лид пишется в dev-sink (консоль),
    форма возвращает успех (D-15) — это ожидаемо в dev.
  </what-built>
  <how-to-verify>
    1. Запусти `npm run dev`, открой http://localhost:3000 — пролистай до секции «Оставить заявку»
       (тёмный navy фон, белая карточка формы).
    2. Проверь поля: «Ваше имя», «Телефон» (плейсхолдер +7 (913) 000-00-00), «Комментарий». Поля имя/
       телефон обязательны, комментарий — нет. НЕТ поля про «оператора».
    3. Отправь форму с именем и телефоном в свободном формате (напр. «8 (913) 123-45-67») → должно
       появиться «Заявка принята / Свяжемся в течение рабочего дня». В консоли dev-сервера — записи
       [dev-sink:email/telegram/sheets] (graceful skip без кредов).
    4. Отправь с пустым именем или коротким телефоном → inline-ошибки красным под полями.
    5. РЕАЛЬНАЯ ДОСТАВКА (end-to-end, не dev-sink): настрой ХОТЯ БЫ ОДИН реальный канал из доступных
       по D-14 — проще всего Email (SMTP) или Google Sheets. Пропиши его креды в `.env.local`
       (email: EMAIL_SMTP_HOST/USER/PASS/FROM/TO; либо sheets: GOOGLE_SERVICE_ACCOUNT_EMAIL/
       GOOGLE_PRIVATE_KEY/GOOGLE_SPREADSHEET_ID + расшарь таблицу на сервис-аккаунт), перезапусти
       `npm run dev`, отправь заявку с главной. Подтверди, что лид РЕАЛЬНО пришёл (письмо в ящике
       EMAIL_TO ИЛИ новая строка в Google-таблице с полями заявки в порядке D-16) — а не только запись
       [dev-sink:*] в консоли. Это доказывает живую доставку через submitLead → оркестратор → адаптер,
       а не только мок-семантику веера из юнит-тестов плана 02.
    6. Открой http://localhost:3000/?equipment=sany-500&months=3#request → над формой баннер
       «Ваш расчёт: Гусеничный кран SANY 500+ · 3 мес. · от 3 500 000 ₽/мес» со ссылкой «изменить».
    7. Открой http://localhost:3000/?equipment=НЕСУЩЕСТВУЕТ&months=3#request → баннера НЕТ (форма без него).
    8. Проверь мобильный вид (DevTools 375px): одна колонка, кнопка full-width, баннер переносится.
    9. Tab-навигация: honeypot-поле НЕ получает фокус; фокус-кольцо оранжевое на полях/кнопке.
    10. Ссылка «Политикой конфиденциальности» под кнопкой ведёт на /privacy.
  </how-to-verify>
  <verify>
    <automated>npm run build</automated>
  </verify>
  <resume-signal>Type "approved" or describe visual/behavioral issues to fix</resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| URLSearchParams (equipment/months) → баннер | Сырой query-param управляет отображением и скрытыми полями лида |
| client form → submitLead | Поля формы (включая honeypot) уходят на серверную обработку |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-10 | Tampering | equipment slug из URLSearchParams в баннере | mitigate | EQUIPMENT.find валидирует slug по доверенному датасету (T-02-06); невалидный → баннер не рендерится (Task 1) |
| T-03-11 | Information Disclosure | XSS через прямую вставку query-параметров в DOM | mitigate | Баннер отображает item.name из датасета, не сырой param; React экранирует текст по умолчанию (Task 1) |
| T-03-04 | Spoofing | honeypot для ботов | mitigate | sr-only поле website присутствует в форме (D-09); серверная проверка в submitLead (план 02) |
| T-03-06 | Information Disclosure | сообщение об ошибке | mitigate | FormError показывает только generic-текст + телефон (D-05); не показывает внутренние ошибки каналов (Task 1) |
</threat_model>

<verification>
- npx tsc --noEmit и npm run build проходят.
- Секция #request с LeadForm на главной; honeypot, согласие /privacy, hidden formType=заявка.
- Баннер валиден только при корректном slug по EQUIPMENT; иначе отсутствует.
- Состояния success (D-03) и error+телефон (D-05) реализованы; телефон свободного ввода (D-08).
- Реальная доставка подтверждена на ≥1 живом канале (email или Sheets), не только dev-sink.
</verification>

<success_criteria>
LEAD-01 закрыт: посетитель оставляет заявку (имя+телефон обязательны, комментарий опц.) на главной;
контекст калькулятора показан баннером (D-06) и уходит в лид (D-07); успех/сбой/валидация — по UI-SPEC;
honeypot+согласие на месте (D-09/D-11). Визуально подтверждено на десктопе и 375px, доставка проверена
на живом канале.
</success_criteria>

<output>
Create `.planning/phases/03-lead-capture-engine/03-03-SUMMARY.md` when done
</output>
