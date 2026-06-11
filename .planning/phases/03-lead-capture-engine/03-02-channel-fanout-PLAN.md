---
phase: 03-lead-capture-engine
plan: 02
type: execute
wave: 2
depends_on: ["03-01-lead-contracts"]
files_modified:
  - lib/leads/adapters/email.ts
  - lib/leads/adapters/telegram.ts
  - lib/leads/adapters/sheets.ts
  - lib/leads/adapters/index.ts
  - lib/leads/orchestrator.ts
  - app/actions/submitLead.ts
  - __tests__/leads/orchestrator.test.ts
  - __tests__/leads/schema.test.ts
autonomous: true
requirements: [LEAD-03, LEAD-04]
user_setup:
  - service: telegram
    why: "Уведомления о лидах в Telegram (D-18, один из 3 активных каналов)"
    env_vars:
      - name: TELEGRAM_BOT_TOKEN
        source: "BotFather → /newbot → токен"
      - name: TELEGRAM_CHAT_ID
        source: "Отправить /start боту, затем getUpdates → message.chat.id"
  - service: google-sheets
    why: "Журнал всех лидов в Google Таблице (D-16)"
    env_vars:
      - name: GOOGLE_SERVICE_ACCOUNT_EMAIL
        source: "Google Cloud Console → сервис-аккаунт → email"
      - name: GOOGLE_PRIVATE_KEY
        source: "JSON ключ сервис-аккаунта (private_key, с литеральными \\n)"
      - name: GOOGLE_SPREADSHEET_ID
        source: "ID из URL Google Таблицы"
    dashboard_config:
      - task: "Расшарить таблицу на email сервис-аккаунта (доступ редактора)"
        location: "Google Sheets → Настройки доступа"
  - service: email-smtp
    why: "Email-уведомление о каждом лиде (D-14 — у заказчика есть SMTP)"
    env_vars:
      - name: EMAIL_SMTP_HOST
        source: "Настройки почтового провайдера (напр. smtp.yandex.ru)"
      - name: EMAIL_SMTP_USER
        source: "Логин SMTP"
      - name: EMAIL_SMTP_PASS
        source: "Пароль приложения SMTP"
      - name: EMAIL_TO
        source: "Email получателя уведомлений (менеджер)"

must_haves:
  truths:
    - "При наличии ≥1 канала с реальными кредами лид доставляется в этот канал (LEAD-03)"
    - "Сбой одного канала не теряет лид в остальных — Promise.allSettled (LEAD-03, D-04, success criterion 3)"
    - "Успех Server Action = хотя бы 1 канал fulfilled (D-04)"
    - "Полный сбой всех каналов → status:error с прямым телефоном +7 993 290 1611 (D-05)"
    - "Honeypot-заполненная заявка отклоняется ДО любого вызова канала (D-09, LEAD-04)"
    - "Невалидный телефон → status:validation, лид не уходит в каналы (LEAD-04, D-08)"
    - "Без реальных кредов канал делает graceful skip + dev-sink в консоль, форма успешна (D-13, D-15)"
    - "Оркестратор расширяем по списку каналов: добавить MAX = один адаптер + регистрация, без переписывания (D-18)"
    - "Секреты каналов читаются только из server-side env, не из NEXT_PUBLIC_ (security)"
    - "Google private_key проходит .replace(/\\n/g,'\\n') перед GoogleAuth (RESEARCH Ошибка 1)"
  artifacts:
    - path: "lib/leads/orchestrator.ts"
      provides: "orchestrateLead(payload) — Promise.allSettled веер + success/fail логика (D-04/D-05/D-18)"
      contains: "Promise.allSettled"
    - path: "app/actions/submitLead.ts"
      provides: "'use server' submitLead(prevState, formData) — honeypot + Zod + оркестрация (LEAD-04, D-09)"
      contains: "'use server'"
    - path: "lib/leads/adapters/telegram.ts"
      provides: "sendTelegram — fetch к api.telegram.org, graceful skip (D-13)"
      contains: "TELEGRAM_BOT_TOKEN"
    - path: "lib/leads/adapters/sheets.ts"
      provides: "appendSheets — googleapis append, private_key .replace, graceful skip (D-16, D-13)"
      contains: "replace(/\\\\n/g"
    - path: "lib/leads/adapters/email.ts"
      provides: "sendEmail — nodemailer SMTP, graceful skip (D-14, D-13)"
      contains: "nodemailer"
    - path: "__tests__/leads/orchestrator.test.ts"
      provides: "Юнит-тесты веера: частичный сбой, полный сбой, honeypot, валидация (D-15)"
      contains: "Promise.allSettled"
  key_links:
    - from: "app/actions/submitLead.ts"
      to: "lib/leads/orchestrator.ts"
      via: "вызов orchestrateLead(parsed.data) после успешного Zod-parse"
      pattern: "orchestrateLead"
    - from: "lib/leads/orchestrator.ts"
      to: "lib/leads/adapters/index.ts"
      via: "массив каналов передаётся в Promise.allSettled"
      pattern: "Promise\\.allSettled"
    - from: "lib/leads/adapters/sheets.ts"
      to: "process.env.GOOGLE_PRIVATE_KEY"
      via: ".replace(/\\\\n/g, '\\n') перед GoogleAuth"
      pattern: "GOOGLE_PRIVATE_KEY"
---

<objective>
Реализовать ядро движка: три адаптера каналов (email/Telegram/Sheets) с graceful skip + dev-sink,
расширяемый оркестратор веера на `Promise.allSettled` (D-04/D-05), единый Server Action с дискриминатором
типа и honeypot+Zod-защитой (D-09, LEAD-04), и юнит-тесты логики веера (D-15). MAX-адаптер НЕ
реализуется — оркестратор расширяем по списку каналов (D-18), оставляется чистый шов.

Purpose: Это сердце фазы — надёжная доставка лида в 3 канала, где сбой одного не теряет лид в
остальных (success criterion 3). Тесты D-15 фиксируют семантику частичного/полного сбоя.
Output: `lib/leads/adapters/{email,telegram,sheets,index}.ts`, `lib/leads/orchestrator.ts`,
`app/actions/submitLead.ts`, `__tests__/leads/{orchestrator,schema}.test.ts`.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/phases/03-lead-capture-engine/03-CONTEXT.md
@.planning/phases/03-lead-capture-engine/03-RESEARCH.md
@.planning/phases/03-lead-capture-engine/03-PATTERNS.md
@.planning/phases/03-lead-capture-engine/03-01-SUMMARY.md

<interfaces>
<!-- Контракты из Wave 1 (план 01). Импортировать напрямую, без реконструкции из кодовой базы. -->

Из lib/leads/types.ts (план 01):
  FormType = 'заявка' | 'звонок'
  LeadPayload = LeadPayloadFull | LeadPayloadCallback
  FormState = { status:'idle' } | { status:'success' } | { status:'error'; message:string }
            | { status:'validation'; errors:Record<string,string[]> }

Из lib/leads/schema.ts (план 01):
  leadSchemaFull, leadSchemaCallback (Zod), normalizePhone(raw)

Из lib/leads/format.ts (план 01):
  formatLeadMessage(payload)  // экранированный HTML для Telegram
  formatLeadText(payload)     // plain-text для email text-части
  formatLeadHtml(payload)     // экранированный html для email
  escapeHtml(s)

Контракт адаптера (этот план определяет):
  каждый адаптер: async (payload: LeadPayload) => Promise<void>
  нет кредов в env → console.log('[dev-sink:<channel>]', payload); return  // graceful skip
  ошибка реального вызова → throw (оркестратор ловит через allSettled)

Канал-реестр (D-18 расширяемость):
  lib/leads/adapters/index.ts экспортирует ACTIVE_CHANNELS: ReadonlyArray<(p:LeadPayload)=>Promise<void>>
  = [sendEmail, sendTelegram, appendSheets]
  Добавить MAX позже = импортировать sendMax + дописать в этот массив, оркестратор не трогается.
</interfaces>

<external_apis>
<!-- Верифицировано в RESEARCH §Детали каналов. -->
Telegram: POST https://api.telegram.org/bot{token}/sendMessage — body {chat_id, text, parse_mode:'HTML'}; токен в URL-пути.
Google Sheets: googleapis v4 spreadsheets.values.append; range `${sheetName}!A:I`; valueInputOption 'RAW'.
  КРИТИЧНО: private_key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n') — иначе PEM-ошибка.
  Имя листа дефолт 'Лиды' (RESEARCH Ошибка 7 — не 'Sheet1').
Email: nodemailer.createTransport({host, port, secure:port===465, auth:{user,pass}}); transporter.sendMail.
</external_apis>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Три адаптера каналов + реестр (email, telegram, sheets, index)</name>
  <files>lib/leads/adapters/email.ts, lib/leads/adapters/telegram.ts, lib/leads/adapters/sheets.ts, lib/leads/adapters/index.ts</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Детали каналов 1/3/4 — точные endpoint, env vars, примеры адаптеров; §Распространённые ошибки 1/2/7)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§lib/leads/adapters — shared graceful-skip pattern; §Google Sheets gotcha)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-13 graceful skip; D-15 dev-sink; D-16 поля и порядок колонок Sheets; D-18 MAX не реализуется)
    - lib/leads/format.ts (план 01 — formatLeadMessage/Text/Html, использовать для тел сообщений)
    - lib/leads/types.ts (план 01 — LeadPayload)
  </read_first>
  <behavior>
    - sendTelegram без TELEGRAM_BOT_TOKEN/CHAT_ID → console.log('[dev-sink:telegram]', payload), resolve (не throw)
    - sendTelegram с кредами и не-ok ответом fetch → throw Error
    - appendSheets без кредов → dev-sink, resolve; с кредами → строит строку из 9 колонок в порядке D-16
    - appendSheets читает private_key через .replace(/\\n/g,'\n')
    - sendEmail без кредов → dev-sink, resolve
    - ACTIVE_CHANNELS — массив из ровно 3 функций (email, telegram, sheets); НЕ содержит MAX
  </behavior>
  <action>
    Создать три адаптера, каждый — async (payload: LeadPayload): Promise<void>, по shared graceful-skip
    паттерну: читать креды из process.env (без NEXT_PUBLIC_ префикса — серверный код); если обязательных
    кредов нет → console.log('[dev-sink:<channel>]', payload) и return (graceful skip, D-13/D-15); при
    реальном вызове и ошибке → throw.
    telegram.ts: fetch POST к https://api.telegram.org/bot${token}/sendMessage, body {chat_id, text:
    formatLeadMessage(payload), parse_mode:'HTML'}; !res.ok → throw.
    sheets.ts: импорт { google } from 'googleapis'; key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,'\n')
    (КРИТИЧНО — RESEARCH Ошибка 1); GoogleAuth с client_email+private_key, scope spreadsheets;
    spreadsheets.values.append, range `${sheetName}!A:I` (sheetName = env GOOGLE_SHEET_NAME ?? 'Лиды');
    строка из 9 колонок строго в порядке D-16: дата/время (ru-RU, timeZone Asia/Omsk), тип обращения
    (formType), имя, телефон, комментарий (?? ''), техника (?? ''), срок (?? ''), ориентир. стоимость
    (?? ''), страница-источник. БЕЗ колонки статуса (D-16).
    email.ts: импорт nodemailer; createTransport({host, port:Number(env ?? 465), secure:port===465,
    auth:{user,pass}}); sendMail({from, to, subject:`Новая заявка: ${formType} — ${name}`, text:
    formatLeadText(payload), html: formatLeadHtml(payload)}).
    index.ts: экспортировать ACTIVE_CHANNELS = [sendEmail, sendTelegram, appendSheets] (ReadonlyArray).
    Комментарий в index.ts: «D-18: добавить MAX = импорт sendMax + push в этот массив; оркестратор не
    меняется». MAX-адаптер НЕ создавать.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - Три файла адаптеров существуют; каждый экспортирует функцию-адаптер сигнатуры (payload)=>Promise<void>.
    - sheets.ts содержит .replace(/\\n/g (источник grep "replace" в sheets.ts) — private_key gotcha закрыт.
    - sheets.ts строит ровно 9 колонок без колонки «статус» (источник: массив row из 9 элементов, порядок по D-16).
    - index.ts экспортирует ACTIVE_CHANNELS длиной 3; НЕ импортирует/не содержит MAX (D-18).
    - Ни один адаптер не использует NEXT_PUBLIC_ для секретов (источник grep — отсутствие NEXT_PUBLIC_ рядом с токенами).
    - npx tsc --noEmit без ошибок.
  </acceptance_criteria>
  <done>Три адаптера с graceful skip и dev-sink готовы; реестр ACTIVE_CHANNELS расширяем; private_key gotcha закрыт; MAX — чистый шов.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Оркестратор веера + Server Action (orchestrator.ts, submitLead.ts)</name>
  <files>lib/leads/orchestrator.ts, app/actions/submitLead.ts</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Паттерн 1 Server Action; §Паттерн 2 оркестратор; §Распространённые ошибки 5)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§app/actions/submitLead.ts; §lib/leads/orchestrator.ts — точный shape, path alias @/)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-04 успех=≥1 канал; D-05 полный сбой→телефон; D-09 honeypot первым; D-18 3 канала)
    - lib/leads/adapters/index.ts (Task 1 — ACTIVE_CHANNELS)
    - lib/leads/types.ts, lib/leads/schema.ts (план 01)
  </read_first>
  <behavior>
    - orchestrateLead с моками, где 1 из 3 каналов rejected, 2 fulfilled → возвращает {status:'success'}
    - orchestrateLead где ВСЕ каналы rejected → {status:'error', message содержит '+7 993 290 1611'}
    - orchestrateLead логирует rejected-каналы через console.error (диагностика частичного сбоя)
    - submitLead с formData где website (honeypot) заполнен → reject ДО Zod-parse и ДО orchestrateLead
    - submitLead с невалидным телефоном → {status:'validation', errors.phone присутствует}, orchestrateLead НЕ вызван
    - submitLead валидной заявки → делегирует в orchestrateLead и возвращает её результат
  </behavior>
  <action>
    Создать lib/leads/orchestrator.ts (серверный модуль, без 'use server' — вызывается из Server Action):
    импорт ACTIVE_CHANNELS из './adapters'; orchestrateLead(payload: LeadPayload): Promise<FormState> =
    results = await Promise.allSettled(ACTIVE_CHANNELS.map(send => send(payload))); forEach: rejected →
    console.error(`Channel ${i} failed:`, r.reason) (НЕ логировать сам payload в prod — PII; лог только
    причины ошибки); anySuccess = results.some(r => r.status==='fulfilled'); anySuccess → {status:'success'};
    иначе {status:'error', message:'Не удалось отправить заявку. Позвоните напрямую: +7 993 290 1611'}
    (точный телефон D-05, точный текст из UI-SPEC §Error States). Использование ACTIVE_CHANNELS.map даёт
    расширяемость D-18: новый канал в массиве — оркестратор не меняется.
    Создать app/actions/submitLead.ts с директивой 'use server' первой строкой: реэкспортировать
    FormState из '@/lib/leads/types' (type re-export); submitLead(prevState: FormState, formData: FormData):
    Promise<FormState>. Порядок строго: (1) honeypot — if (formData.get('website')) return {status:'error',
    message:'Spam detected'} ДО любого parse и ДО оркестрации (D-09); (2) опционально time-trap (на
    усмотрение — если дёшево/невидимо, отсечка сабмитов <2–3 сек по hidden timestamp; иначе пропустить);
    (3) formType = formData.get('formType'); выбрать схему leadSchemaCallback при 'звонок', иначе
    leadSchemaFull; (4) schema.safeParse(Object.fromEntries(formData)); !success → {status:'validation',
    errors: parsed.error.flatten().fieldErrors}; (5) return orchestrateLead(parsed.data). Path alias @/.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - lib/leads/orchestrator.ts содержит Promise.allSettled и итерирует ACTIVE_CHANNELS (источник grep).
    - Полный сбой возвращает message с '+7 993 290 1611' (источник: строка телефона в orchestrator.ts).
    - orchestrator.ts НЕ логирует payload в console.error (источник: console.error логирует r.reason, не payload — защита PII T-03-05).
    - app/actions/submitLead.ts первая строка 'use server'; honeypot-проверка предшествует safeParse (источник: порядок строк — get('website') выше safeParse).
    - submitLead реэкспортирует/импортирует FormState из @/lib/leads/types (единый контракт, не дублируется).
    - npx tsc --noEmit без ошибок.
    (Поведение — юнит-тестами Task 3.)
  </acceptance_criteria>
  <done>Оркестратор на Promise.allSettled с D-04/D-05 семантикой и расширяемостью D-18; Server Action с honeypot-first + Zod готов.</done>
</task>

<task type="auto">
  <name>Task 3: Юнит-тесты логики веера и валидации (D-15)</name>
  <files>__tests__/leads/orchestrator.test.ts, __tests__/leads/schema.test.ts</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-15 — что именно тестировать: Promise.allSettled, валидация, частичный/полный сбой)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§__tests__/leads/orchestrator.test.ts — объём тестов)
    - lib/leads/orchestrator.ts, app/actions/submitLead.ts (Task 2 — что тестируем)
    - lib/leads/schema.ts (план 01 — normalizePhone, схемы)
    - vitest.config.ts (план 01 — раннер, alias @)
  </read_first>
  <action>
    Написать юнит-тесты vitest. orchestrator.test.ts: замокать модуль '@/lib/leads/adapters' (vi.mock)
    так, чтобы ACTIVE_CHANNELS состоял из управляемых fn (resolve/reject по сценарию). Кейсы:
    (1) все каналы resolve → status 'success'; (2) 1 reject + 2 resolve (частичный сбой) → 'success'
    (D-04, success criterion 3 — лид не потерян); (3) все reject (полный сбой) → 'error' и message
    содержит '+7 993 290 1611' (D-05); (4) проверить, что console.error вызван для каждого rejected, но
    payload в него не передан (PII). Дополнительно покрыть submitLead: honeypot-заполненный formData →
    результат НЕ 'success' и orchestrateLead не вызван (замокать orchestrator); невалидный телефон →
    'validation' с errors.phone. schema.test.ts: normalizePhone для входов 8XXXXXXXXXX, +7 XXX...,
    7XXXXXXXXXX, 10-значный → все дают +7XXXXXXXXXX (D-08, РФ+КЗ); слишком короткий/длинный → схема
    отклоняет с текстом "Введите корректный номер телефона (РФ или Казахстан)"; leadSchemaFull без имени
    → "Укажите имя"; leadSchemaCallback с лишним полем comment игнорирует его (callback — только имя+тел).
    Все импорты через alias @.
  </action>
  <verify>
    <automated>npm test</automated>
  </verify>
  <acceptance_criteria>
    - npm test завершается 0 со всеми проходящими тестами.
    - orchestrator.test.ts содержит кейс частичного сбоя (1 reject → 'success') и полного сбоя (все reject → 'error' с телефоном) — источник grep описаний it/test.
    - submitLead-кейс honeypot подтверждает, что orchestrateLead НЕ вызван при заполненном website (источник: assert на mock-call count = 0).
    - schema.test.ts покрывает ≥4 формата телефона в normalizePhone (источник: 4+ expect на normalizePhone).
    - Число тест-кейсов ≥ 8 (источник: подсчёт it/test блоков).
  </acceptance_criteria>
  <done>Логика веера (частичный/полный сбой), honeypot-gate и нормализация телефона покрыты юнит-тестами; npm test зелёный (D-15).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| client → Server Action (submitLead) | Публичная POST-поверхность; недоверенный FormData с PII |
| Server Action → внешние каналы | Server-side env-секреты пересекают границу к Telegram/SMTP/Google |
| lead-поля → исходящие сообщения | name/comment встраиваются в Telegram HTML / email html |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-04 | Spoofing/DoS | submitLead — спам-боты | mitigate | Honeypot-проверка ДО parse (Task 2) + Zod-валидация (D-09, LEAD-04); rate-limit сознательно отложен (D-09, низкий B2B-трафик) |
| T-03-05 | Information Disclosure | console.error в оркестраторе | mitigate | Логируется только r.reason (ошибка канала), НЕ payload — PII не утекает в prod-логи (Task 2) |
| T-03-06 | Information Disclosure | сообщение об ошибке посетителю | mitigate | Посетитель видит только generic-текст + телефон (D-05); внутренние ошибки каналов не пробрасываются в UI (Task 2) |
| T-03-07 | Information Disclosure | секреты каналов | mitigate | Все токены читаются из process.env без NEXT_PUBLIC_ в серверных адаптерах/action (Task 1/2); никогда не на клиенте |
| T-03-02 | Tampering | HTML-инъекция через name/comment | mitigate | formatLeadMessage/formatLeadHtml экранируют (escapeHtml из плана 01); адаптеры не строят сырой HTML из payload (Task 1) |
| T-03-08 | Tampering | подмена discriminator formType | mitigate | Zod z.literal('заявка'|'звонок') в схемах — неизвестный formType не проходит safeParse (Task 2, план 01) |
| T-03-09 | Denial of Service | гигантский ввод в полях | mitigate | Zod max() bounds: name 100, comment 500, months ≤60 (план 01); ограничивает размер payload |
</threat_model>

<verification>
- npm test зелёный: частичный сбой → success, полный сбой → error+телефон, honeypot-gate, нормализация телефона (D-15).
- npx tsc --noEmit без ошибок.
- ACTIVE_CHANNELS = 3 канала; MAX не реализован; оркестратор итерирует список (D-18 расширяемость).
- sheets.ts применяет .replace(/\\n/g,'\n'); orchestrator.error не логирует payload.
</verification>

<success_criteria>
Движок доставляет лид в 3 канала через Promise.allSettled: сбой одного не теряет лид (success
criterion 3, D-04); полный сбой даёт телефон-fallback (D-05); honeypot+Zod блокируют спам до записи
(LEAD-04, D-09); архитектура расширяема для MAX (D-18); юнит-тесты фиксируют семантику (D-15).
</success_criteria>

<output>
Create `.planning/phases/03-lead-capture-engine/03-02-SUMMARY.md` when done
</output>
