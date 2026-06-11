---
phase: 03-lead-capture-engine
plan: 04
type: execute
wave: 3
depends_on: ["03-02-channel-fanout", "03-03-lead-form"]
files_modified:
  - components/forms/CallbackForm.tsx
  - components/modal/CallbackModal.tsx
  - components/modal/FloatingCallButton.tsx
  - components/modal/ModalRoot.tsx
  - app/layout.tsx
  - app/globals.css
autonomous: false
requirements: [LEAD-02]
user_setup: []

must_haves:
  truths:
    - "Кнопка «Заказать звонок» (плавающая) присутствует на каждой странице (LEAD-02, D-02)"
    - "Клик по плавающей кнопке открывает модалку с формой имя+телефон (LEAD-02, D-01)"
    - "Модалка отправляет лид через тот же submitLead с formType=звонок (D-01)"
    - "Модалка закрывается по Escape и клику по оверлею, фокус заперт внутри (a11y, Claude's Discretion)"
    - "При открытии фокус ставится на поле имени (a11y)"
    - "Успех в модалке показывает «Перезвоним в ближайшее время / Свяжемся в течение рабочего дня», модалка не закрывается автоматически (D-03)"
    - "CallbackForm имеет honeypot и согласие 152-ФЗ со ссылкой на /privacy (D-09, D-11)"
    - "Анимация открытия отключается при prefers-reduced-motion (a11y)"
  artifacts:
    - path: "components/forms/CallbackForm.tsx"
      provides: "Компактная форма имя+телефон на useActionState + submitLead, formType=звонок (LEAD-02)"
      contains: "value=\"звонок\""
    - path: "components/modal/CallbackModal.tsx"
      provides: "Нативный <dialog> showModal/close, focus-trap, Escape/overlay close (D-02)"
      contains: "showModal"
    - path: "components/modal/FloatingCallButton.tsx"
      provides: "Sticky fixed кнопка-триггер на каждой странице (LEAD-02, D-02)"
      contains: "fixed"
    - path: "components/modal/ModalRoot.tsx"
      provides: "Client-обёртка с состоянием open, монтирует кнопку+модалку (D-02)"
      contains: "useState"
    - path: "app/layout.tsx"
      provides: "Монтаж ModalRoot на каждой странице (LEAD-02, D-02)"
      contains: "ModalRoot"
  key_links:
    - from: "components/modal/ModalRoot.tsx"
      to: "components/modal/CallbackModal.tsx"
      via: "isOpen/onClose проп из состояния open"
      pattern: "CallbackModal"
    - from: "components/forms/CallbackForm.tsx"
      to: "app/actions/submitLead.ts"
      via: "useActionState(submitLead, initialState), hidden formType=звонок"
      pattern: "useActionState\\(submitLead"
    - from: "app/layout.tsx"
      to: "components/modal/ModalRoot.tsx"
      via: "рендер <ModalRoot /> в <body> после Footer"
      pattern: "<ModalRoot"
---

<objective>
Построить путь быстрого лида «Заказать звонок» (LEAD-02): компактная форма имя+телефон в модалке,
плавающая sticky-кнопка на каждой странице (D-02), нативный `<dialog>` с focus-trap и закрытием по
Escape/оверлею. Та же логика доставки — `submitLead` с дискриминатором `formType=звонок` (D-01).

Purpose: LEAD-02 требует кнопку обратного звонка на каждой странице — это второй вход в движок лида,
минимальное трение (только имя+телефон). Монтируется в layout, поэтому работает на всех страницах.
Output: `components/forms/CallbackForm.tsx`, `components/modal/{CallbackModal,FloatingCallButton,ModalRoot}.tsx`,
изменения в `app/layout.tsx` и `app/globals.css` (keyframes модалки).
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
@.planning/phases/03-lead-capture-engine/03-03-SUMMARY.md
@components/layout/Header.tsx
@components/ui/ButtonPrimary.tsx
@components/forms/FormSuccess.tsx
@components/forms/FormError.tsx
@app/layout.tsx

<interfaces>
<!-- Контракты из Wave 2 (план 02), Wave 3 (план 03) и существующего кода. -->

Из app/actions/submitLead.ts (план 02):
  submitLead(prevState: FormState, formData: FormData): Promise<FormState>  // 'use server'
  FormState: см. план 01/02 (idle | success | error{message} | validation{errors})
  formType='звонок' выбирает leadSchemaCallback (только имя+телефон+sourcePage)

Из components/forms/FormSuccess.tsx и FormError.tsx (план 03 — выполняется ДО этого плана):
  FormSuccess: props { heading, body, onReset? }, aria-live="polite" — переиспользуется в модалке
    с heading «Перезвоним в ближайшее время», body «Свяжемся в течение рабочего дня.» (D-03).
  FormError: inline-блок «Не удалось отправить заявку» + телефон tel:+79932901611 (D-05).
  ⚠ Эти компоненты СОЗДАЁТ план 03. Этот план зависит от 03-03-lead-form (depends_on), поэтому
    они уже существуют — импортировать напрямую из @/components/forms, НЕ создавать дубликаты.

Из components/layout/Header.tsx (существует — паттерн-донор):
  useEffect + Escape-close для mobile-меню (строки 54–63); sticky/z-index паттерн; inline-hex.

Из components/ui/ButtonPrimary.tsx (существует):
  <ButtonPrimary type="submit" disabled={pending}> для submit модалки.

Из app/layout.tsx (существует — модифицировать):
  RootLayout — серверный компонент; <body> рендерит <Header/>{children}<Footer/>. Добавить <ModalRoot/>
  после <Footer/> (ModalRoot — 'use client' граница, как Header).

React 19: import { useActionState } from 'react'.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: CallbackForm — компактная форма имя+телефон (LEAD-02)</name>
  <files>components/forms/CallbackForm.tsx</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§CallbackForm — поля, hidden formType=звонок, submit, согласие, success state внутри модалки; §Copywriting → CallbackModal; §Error States — точные тексты ошибок валидации)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§CallbackForm — идентично LeadForm кроме 2 полей, formType=звонок, без контейнера)
    - components/catalog/Calculator.tsx (input onFocus/onBlur inline-hex паттерн)
    - components/ui/ButtonPrimary.tsx (submit, pending)
    - app/actions/submitLead.ts (план 02 — submitLead, FormState)
    - components/forms/FormSuccess.tsx (план 03 — уже создан; импортировать для success-состояния модалки, НЕ дублировать)
    - components/forms/FormError.tsx (план 03 — уже создан; импортировать для состояния полного сбоя, НЕ дублировать)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-01 formType звонок; D-08 свободный телефон; D-09 honeypot; D-11 согласие)
  </read_first>
  <action>
    CallbackForm.tsx ('use client'): import { useActionState } from 'react'; submitLead из @/app/actions.
    const [state, action, pending] = useActionState(submitLead, { status:'idle' }). Принимать опц. проп
    onSuccess?:()=>void (модалка может реагировать). Поля — ТОЛЬКО имя + телефон (без comment/equipment/
    months) по контракту leadSchemaCallback:
    - Honeypot <input name="website" sr-only tabIndex={-1} aria-hidden="true" autoComplete="off"> (D-09).
    - <input type="hidden" name="formType" value="звонок" /> (D-01 дискриминатор).
    - <input type="hidden" name="sourcePage" /> = document.location.pathname через useEffect (D-07), дефолт "/".
    - «Ваше имя»: type=text name=name autoComplete=given-name required maxLength=100, placeholder «Иван Петров».
    - «Телефон»: type=tel name=phone autoComplete=tel inputMode=tel required, placeholder «+7 (913) 000-00-00»,
      БЕЗ маски (D-08).
    Контракт инпута — тот же, что в LeadForm (UI-SPEC §CallbackForm ссылается на §LeadForm): height 48px,
    bg #FFFFFF, border 1px #B0BEC5, hover/focus #0F2A47 + outline 2px #F26522 (onFocus/onBlur, Tailwind v4
    caveat), error #DC2626. Single column (компактная модалка). Inline-ошибки при status==='validation'
    под полями (<p role="alert"> 14px #DC2626), текст state.errors[field]?.[0] — точные строки совпадают с
    §Error States: пустое имя «Укажите имя», имя <2 «Имя должно содержать не менее 2 символов», пустой
    телефон «Укажите телефон», невалидный телефон «Введите корректный номер телефона (РФ или Казахстан)».
    Submit <ButtonPrimary type="submit" disabled={pending}> «Заказать звонок» (idle)/«Отправляем...»
    (pending), full-width (w-full). При status==='error' → рендерить <FormError /> (план 03, D-05) — форма
    остаётся. Согласие (D-11) под кнопкой: «Нажимая «Заказать звонок», вы соглашаетесь с обработкой
    персональных данных в соответствии с <a href="/privacy">Политикой конфиденциальности</a>.» Success
    (D-03): когда status==='success', рендерить <FormSuccess heading="Перезвоним в ближайшее время"
    body="Свяжемся в течение рабочего дня." /> (план 03, переиспользовать — НЕ дублировать) ВНУТРИ формы и
    вызвать onSuccess?.() — модалку НЕ закрывать автоматически (UI-SPEC §CallbackForm success state). Все
    тексты — UI-SPEC §Copywriting, hardcoded hex.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - CallbackForm.tsx первая строка 'use client'; useActionState(submitLead (источник grep).
    - Содержит hidden formType value="звонок" и honeypot name="website" (источник grep).
    - НЕТ полей comment/equipment/months (callback — только имя+телефон, LEAD-02; источник: отсутствие name="comment").
    - Импортирует FormSuccess и FormError из @/components/forms (план 03 — переиспользование, не дубликаты; источник grep import).
    - Success-состояние использует heading «Перезвоним в ближайшее время» и body «Свяжемся в течение рабочего дня.» (D-03).
    - Согласие со ссылкой "/privacy" присутствует (D-11).
    - phone — type=tel без pattern/маски (D-08).
    - npx tsc --noEmit без ошибок.
  </acceptance_criteria>
  <done>Компактная форма обратного звонка (имя+телефон) на useActionState с formType=звонок, honeypot, согласием и состояниями (FormSuccess/FormError из плана 03) — по UI-SPEC.</done>
</task>

<task type="auto">
  <name>Task 2: CallbackModal (нативный dialog) + FloatingCallButton + keyframes</name>
  <files>components/modal/CallbackModal.tsx, components/modal/FloatingCallButton.tsx, app/globals.css</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§CallbackModal — dialog spec, overlay, header, close button, keyboard, animation; §FloatingCallButton — позиция/размеры/цвета/safe-area; §Motion)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§CallbackModal — native <dialog> showModal/close, handleClick overlay; §FloatingCallButton — sticky fixed, ButtonPrimary reuse, inline-hex onMouseEnter/Leave; §lucide-react import)
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Примеры кода — Модалка с нативным <dialog>; §Ошибка 4 focus-trap)
    - components/layout/Header.tsx (Escape-close useEffect, sticky/z-index, inline-hex)
    - app/globals.css (куда добавить @keyframes — серверный CSS, безопасен от Tailwind v4 caveat)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-02 плавающая кнопка в layout; Claude's Discretion — анимация/focus-trap/Escape/overlay)
  </read_first>
  <action>
    CallbackModal.tsx ('use client'): принимает { isOpen, onClose }. useRef<HTMLDialogElement>. useEffect
    по isOpen: isOpen → dialog.showModal() (встроенный focus-trap + блокировка фона, RESEARCH Ошибка 4),
    иначе dialog.close(). onClick по dialog: если e.target === dialogRef.current → onClose() (закрытие по
    оверлею). onClose на <dialog> (нативное закрытие/ Escape вызывает onClose). По UI-SPEC §CallbackModal:
    width min(480px, 100vw - 32px), bg #FFFFFF, radius 8px, padding 32px/24px, box-shadow 0 20px 60px
    rgba(15,42,71,0.25), max-height 90dvh, overflow-y auto; backdrop (dialog::backdrop в globals.css)
    rgba(15,42,71,0.6) + blur(2px). Header: flex space-between, h2 «Заказать звонок» 24px/700 #0F2A47;
    close <button aria-label="Закрыть окно"> 44×44px, lucide <X> 20px #5A6B7B, hover bg #F4F6F9, focus
    ring orange. Внутри модалки рендерить <CallbackForm /> (Task 1). При открытии — фокус на первое поле
    имени (useEffect: после showModal найти input[name=name]?.focus()). Анимация открытия — через CSS
    класс/keyframes (см. ниже), не инлайн.
    FloatingCallButton.tsx ('use client'): принимает { onOpen }. <button type="button" onClick={onOpen}
    aria-label="Заказать обратный звонок">. По UI-SPEC §FloatingCallButton: fixed bottom-6 right-6
    z-index 40 (ниже Header z-50), круг 56×56 desktop / 52×52 mobile, bg #0F2A47 (navy, НЕ orange —
    резерв orange для primary CTA), lucide <Phone> 22/20px #FFFFFF, box-shadow per spec; hover bg #1A3A5C
    + scale(1.05) + усиленная тень (onMouseEnter/Leave inline-hex, Tailwind v4 caveat); active scale(0.96);
    focus ring 2px #F26522 offset 2px; safe-area bottom max(24px, env(safe-area-inset-bottom)+16px).
    globals.css: добавить @keyframes для появления dialog (opacity 0→1, translateY(8px)→0, 150ms ease-out)
    и применить к dialog[open]; под @media (prefers-reduced-motion: reduce) — без анимации/трансформа
    (мгновенно). Также backdrop-стиль dialog::backdrop. Это серверный CSS — безопасно (не Tailwind v4 client caveat).
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <acceptance_criteria>
    - CallbackModal.tsx содержит showModal (источник grep) и обработчик закрытия по overlay (e.target === dialogRef.current).
    - CallbackModal рендерит <CallbackForm /> (источник grep).
    - FloatingCallButton.tsx содержит fixed и bg #0F2A47 (navy, не #F26522; источник: отсутствие #F26522 как background кнопки), aria-label «Заказать обратный звонок».
    - app/globals.css содержит @keyframes для модалки и @media (prefers-reduced-motion: reduce) блок (источник grep).
    - npx tsc --noEmit и npm run build проходят.
  </acceptance_criteria>
  <done>Нативный dialog с focus-trap и закрытием по Escape/оверлею; плавающая navy-кнопка; анимация с reduced-motion fallback — по UI-SPEC.</done>
</task>

<task type="auto">
  <name>Task 3: ModalRoot + монтаж в app/layout.tsx (LEAD-02 — на каждой странице)</name>
  <files>components/modal/ModalRoot.tsx, app/layout.tsx</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§app/layout.tsx modified — ModalRoot client wrapper, монтаж после Footer)
    - app/layout.tsx (текущий — серверный компонент, добавить <ModalRoot/> в body)
    - components/modal/CallbackModal.tsx, FloatingCallButton.tsx (Task 2)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-02 монтаж в layout.tsx — кнопка на каждой странице)
  </read_first>
  <action>
    ModalRoot.tsx ('use client'): const [open, setOpen] = useState(false); рендер <>
    <FloatingCallButton onOpen={() => setOpen(true)} /> <CallbackModal isOpen={open}
    onClose={() => setOpen(false)} /> </>. Это 'use client' граница, аналогично тому, как Header —
    клиентский компонент в серверном layout.
    app/layout.tsx (остаётся серверным компонентом — НЕ добавлять 'use client'): импортировать ModalRoot
    из @/components/modal/ModalRoot; рендерить <ModalRoot /> в <body> после <Footer />. Не трогать
    шрифты/metadata/Header/Footer. Поскольку layout оборачивает все страницы, плавающая кнопка и модалка
    появятся на каждой странице (LEAD-02, D-02).
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <acceptance_criteria>
    - ModalRoot.tsx первая строка 'use client'; содержит useState и рендерит FloatingCallButton + CallbackModal (источник grep).
    - app/layout.tsx содержит <ModalRoot и НЕ имеет директивы 'use client' (остаётся RSC; источник: первая строка не 'use client').
    - Существующие Header/Footer/шрифты в layout сохранены (источник: строки не удалены).
    - npx tsc --noEmit и npm run build проходят.
  </acceptance_criteria>
  <done>ModalRoot монтирован в layout; плавающая кнопка и модалка доступны на каждой странице (LEAD-02).</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 4: Визуальная проверка плавающей кнопки и модалки звонка</name>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§FloatingCallButton; §CallbackModal; §CallbackForm — эталон)
  </read_first>
  <what-built>
    Плавающая sticky-кнопка «Заказать звонок» (navy, низ-право) на каждой странице (LEAD-02, D-02),
    открывающая модалку с компактной формой имя+телефон через тот же submitLead (formType=звонок).
    Нативный <dialog> с focus-trap, закрытием по Escape/оверлею, анимацией. Без кредов каналов лид
    пишется в dev-sink, модалка показывает успех (ожидаемо в dev).
  </what-built>
  <how-to-verify>
    1. `npm run dev`, открой любую страницу (главная, /catalog, /catalog/sany-500) — плавающая круглая
       navy-кнопка с иконкой телефона в правом нижнем углу на КАЖДОЙ странице.
    2. Клик по кнопке → открывается модалка «Заказать звонок» с полями имя+телефон (без комментария).
       Фон затемнён (navy 60%), фокус на поле имени.
    3. Escape закрывает модалку; повторно открой; клик по затемнённому фону закрывает; клик внутри
       карточки — НЕ закрывает.
    4. Tab внутри модалки циклится только по её элементам (focus-trap), не уходит на фон.
    5. Отправь имя+телефон → «Перезвоним в ближайшее время / Свяжемся в течение рабочего дня», модалка
       остаётся открытой; в консоли dev — [dev-sink:*] записи.
    6. Отправь пустое имя/короткий телефон → inline-ошибки красным.
    7. РЕАЛЬНАЯ ДОСТАВКА (end-to-end, не dev-sink): настрой ХОТЯ БЫ ОДИН реальный канал из доступных
       по D-14 — проще всего Email (SMTP) или Google Sheets. Пропиши его креды в `.env.local`
       (email: EMAIL_SMTP_HOST/USER/PASS/FROM/TO; либо sheets: GOOGLE_SERVICE_ACCOUNT_EMAIL/
       GOOGLE_PRIVATE_KEY/GOOGLE_SPREADSHEET_ID + расшарь таблицу на сервис-аккаунт), перезапусти
       `npm run dev`, отправь звонок из модалки. Подтверди, что лид РЕАЛЬНО пришёл (письмо в ящике
       EMAIL_TO ИЛИ новая строка в Google-таблице) — а не только запись [dev-sink:*] в консоли.
       Это доказывает, что цепочка доставки работает на живом канале, а не только в моках/dev-sink.
    8. Мобильный вид (375px): кнопка 52px, не перекрывает критичный контент; модалка не упирается в края
       (отступ), скроллится при необходимости.
    9. В системных настройках включи «уменьшить движение» (или DevTools rendering → prefers-reduced-motion)
       → модалка открывается без анимации.
    10. Кнопка navy (#0F2A47), НЕ оранжевая — оранжевый зарезервирован за primary CTA.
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
| client modal form → submitLead | Поля callback-формы (включая honeypot) уходят на серверную обработку |
| every page → floating button | Триггер лида присутствует глобально через layout |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-04 | Spoofing | honeypot в callback-форме | mitigate | sr-only website-поле в CallbackForm (D-09); серверная проверка в submitLead (план 02) |
| T-03-08 | Tampering | formType=звонок дискриминатор | mitigate | Zod z.literal('звонок') → leadSchemaCallback; неизвестный тип не проходит (план 02) |
| T-03-06 | Information Disclosure | сообщение об ошибке в модалке | mitigate | Только generic-текст + телефон (D-05); внутренние ошибки каналов не показываются (Task 1) |
| T-03-12 | Tampering | a11y/focus escape из модалки | accept | Нативный <dialog> showModal() даёт focus-trap; не security-критично, низкий риск (Task 2) |
</threat_model>

<verification>
- npx tsc --noEmit и npm run build проходят.
- Плавающая кнопка на каждой странице (монтаж в layout); navy, не orange.
- Модалка: showModal focus-trap, Escape/overlay close, success без авто-закрытия (D-03).
- CallbackForm: только имя+телефон, formType=звонок, honeypot, согласие /privacy; FormSuccess/FormError из плана 03.
- prefers-reduced-motion отключает анимацию.
- Реальная доставка подтверждена на ≥1 живом канале (email или Sheets), не только dev-sink.
</verification>

<success_criteria>
LEAD-02 закрыт: кнопка «Заказать звонок» на каждой странице (D-02) открывает модалку с формой
имя+телефон, отправляющей лид через тот же движок (formType=звонок, D-01); модалка доступна,
с focus-trap и закрытием по Escape/оверлею; honeypot+согласие на месте. Визуально подтверждено,
доставка проверена на живом канале.
</success_criteria>

<output>
Create `.planning/phases/03-lead-capture-engine/03-04-SUMMARY.md` when done
</output>
