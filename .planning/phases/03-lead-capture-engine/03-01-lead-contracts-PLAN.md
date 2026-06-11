---
phase: 03-lead-capture-engine
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - package.json
  - vitest.config.ts
  - lib/leads/types.ts
  - lib/leads/schema.ts
  - lib/leads/format.ts
  - __tests__/leads/normalize-phone.smoke.test.ts
  - .env.local.example
  - .gitignore
autonomous: false
requirements: [LEAD-01, LEAD-02, LEAD-03, LEAD-04]
user_setup: []

must_haves:
  truths:
    - "Phone входа 8XXXXXXXXXX и +7XXXXXXXXXX нормализуются в единый +7XXXXXXXXXX (D-08)"
    - "Телефон вне диапазона 10–11 цифр отклоняется валидацией (D-08, LEAD-04)"
    - "Схема заявки требует имя+телефон, комментарий опционален (LEAD-01)"
    - "Схема звонка требует только имя+телефон (LEAD-02)"
    - "Нормализация телефона покрыта smoke-тестом в Wave 1 (4 формата → +7XXXXXXXXXX, D-08)"
    - "Секреты каналов перечислены только в .env.local.example, .env.local в .gitignore (D-13)"
    - "Тест-раннер vitest установлен и npm test запускается (D-15)"
  artifacts:
    - path: "lib/leads/types.ts"
      provides: "LeadPayload union (заявка/звонок), FormType, FormState contract"
      contains: "export type LeadPayload"
    - path: "lib/leads/schema.ts"
      provides: "leadSchemaFull, leadSchemaCallback, normalizePhone — Zod v4 (LEAD-04, D-08)"
      contains: "normalizePhone"
    - path: "lib/leads/format.ts"
      provides: "formatLeadMessage/formatLeadText/formatLeadHtml — единое экранированное представление лида (D-07)"
      contains: "export function formatLeadMessage"
    - path: "__tests__/leads/normalize-phone.smoke.test.ts"
      provides: "Wave-1 smoke-тест normalizePhone — 4 формата телефона (D-08, WARNING 1)"
      contains: "normalizePhone"
    - path: ".env.local.example"
      provides: "Плейсхолдеры env для 3 каналов + зарезервированный MAX-блок (D-13, D-18)"
      contains: "TELEGRAM_BOT_TOKEN"
    - path: "vitest.config.ts"
      provides: "Конфигурация тест-раннера для юнит-тестов веера (D-15)"
      exports: []
  key_links:
    - from: "lib/leads/schema.ts"
      to: "lib/leads/types.ts"
      via: "z.infer экспортируется как LeadPayload-совместимый тип"
      pattern: "z\\.infer"
---

<objective>
Заложить контракты и фундамент движка лидов: TypeScript-типы payload, Zod-схемы с нормализацией
телефона (D-08), единый экранированный форматтер сообщения лида (D-07 + защита от инъекций),
плейсхолдеры env для 3 каналов (D-13) и тест-раннер vitest (D-15). Это Wave 1 — всё остальное
(адаптеры, оркестратор, Server Action, формы) строится поверх этих контрактов.

Purpose: Дать исполнителям следующих волн готовые контракты (типы, схема, форматтер, FormState),
чтобы они не реконструировали их из кодовой базы. Interface-first: сначала контракты, потом реализация.
Нетривиальная логика normalizePhone (D-08) покрыта smoke-тестом уже в Wave 1, чтобы регрессии ловились рано.
Output: Установленные зависимости (zod, googleapis, nodemailer, vitest), `lib/leads/types.ts`,
`lib/leads/schema.ts`, `lib/leads/format.ts`, `__tests__/leads/normalize-phone.smoke.test.ts`,
`.env.local.example`, обновлённый `.gitignore`, `vitest.config.ts`.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/03-lead-capture-engine/03-CONTEXT.md
@.planning/phases/03-lead-capture-engine/03-RESEARCH.md
@.planning/phases/03-lead-capture-engine/03-PATTERNS.md

<interfaces>
<!-- Контракты, которые этот план СОЗДАЁТ для downstream-волн. Исполнитель определяет их здесь. -->

FormState (определяется в lib/leads/types.ts, реэкспортируется Server Action в Wave 2):
  discriminated union по полю status:
    { status: 'idle' }
    { status: 'success' }
    { status: 'error'; message: string }
    { status: 'validation'; errors: Record<string, string[]> }

LeadPayload (lib/leads/types.ts):
  union LeadPayloadFull | LeadPayloadCallback
  Full:     formType:'заявка'; name; phone; comment?; equipment?; months?; estimatedCost?; sourcePage
  Callback: formType:'звонок'; name; phone; sourcePage

Существующий контракт из data/equipment.ts (НЕ менять):
  EQUIPMENT (as const satisfies Equipment[]), formatPrice(rub), buildRequestHref(slug, months)
  — query ДО фрагмента (CR-01). Schema поле equipment — это slug, валидируется по EQUIPMENT downstream.
</interfaces>
</context>

<tasks>

<task type="checkpoint:human-verify" gate="blocking-human">
  <name>Task 1: Package legitimacy gate — подтвердить установку zod, googleapis, nodemailer, vitest</name>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Аудит легитимности пакетов; §Стандартный стек)
    - package.json (текущие зависимости — подтвердить, что zod/googleapis/nodemailer/vitest отсутствуют)
  </read_first>
  <what-built>
    Пока ничего не установлено. RESEARCH §Аудит легитимности пометил ВСЕ пакеты как [ASSUMED]
    (slopcheck недоступен в sandbox), но верифицировал каждый через npm registry + официальный репозиторий:
    - zod@4.4.3 — github.com/colinhacks/zod (официальный, ~6 лет)
    - googleapis@173.0.0 — github.com/googleapis/google-api-nodejs-client (официальный Google, ~14 лет)
    - nodemailer@8.0.11 — github.com/nodemailer/nodemailer (стандарт Node.js email, ~15 лет)
    - vitest (последняя стабильная) — тест-раннер для D-15 (выбор Claude; альтернатива jest)
    - @types/nodemailer (devDep, DefinitelyTyped)
    Пакет @maxhub/max-bot-api НЕ устанавливается (MAX отложен — D-18; MAX-адаптер не реализуется этой фазой).
  </what-built>
  <how-to-verify>
    1. Открой npmjs.com/package/zod, npmjs.com/package/googleapis, npmjs.com/package/nodemailer,
       npmjs.com/package/vitest — подтверди, что это официальные пакеты (не тайпосквоттинг).
    2. Подтверди, что НЕ устанавливаем @maxhub/max-bot-api (MAX отложен по D-18).
    3. Реши: nodemailer (SMTP, рекомендован RESEARCH — у заказчика есть SMTP по D-14) или resend.
    Ответь «approved» для установки или укажи замены.
  </how-to-verify>
  <action>
    Это блокирующий чекпойнт легитимности пакетов (security_enforcement). НЕ авто-аппрувится.
    После «approved» исполнитель устанавливает рантайм-зависимости zod, googleapis, nodemailer и
    dev-зависимости vitest, @types/nodemailer. Версии — последние стабильные на момент установки
    (RESEARCH зафиксировал zod@4.4.3 / googleapis@173.0.0 / nodemailer@8.0.11 как проверенные).
    Менеджер пакетов — npm (package-lock в проекте). MAX-пакет не ставится.
  </action>
  <verify>
    <automated>N/A — блокирующий human-gate легитимности пакетов (намеренно без авто-проверки до аппрува). Downstream автоматические проверки этой фазы: npm test (Task 2 + Task 6), npx tsc --noEmit (Task 3 + Task 4).</automated>
  </verify>
  <acceptance_criteria>
    - Пользователь явно ответил «approved» (или указал замену) перед любым npm install.
    - package.json dependencies содержит zod, googleapis, nodemailer; devDependencies содержит vitest, @types/nodemailer.
    - package.json НЕ содержит @maxhub/max-bot-api (D-18).
  </acceptance_criteria>
  <resume-signal>Type "approved" or specify package substitutions (e.g. "use resend instead of nodemailer")</resume-signal>
</task>

<task type="auto">
  <name>Task 2: Установить тест-раннер vitest и скрипт npm test</name>
  <files>package.json, vitest.config.ts</files>
  <read_first>
    - package.json (секция scripts — добавить test; secция devDependencies)
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Проверка окружения — Node>=18, npm)
    - tsconfig.json (path alias "@/*" → "./*" — vitest должен резолвить тот же alias)
  </read_first>
  <action>
    После аппрува Task 1 установить vitest как devDependency. Создать vitest.config.ts в корне:
    test.environment = 'node' (логика веера серверная, DOM не нужен), включить резолв alias `@`
    в корень проекта (соответствует tsconfig paths "@/*": ["./*"]) через test.alias или resolve.alias.
    Добавить в package.json scripts: "test": "vitest run" и "test:watch": "vitest".
    Тестовые файлы кладутся в __tests__/leads/ (smoke-тест normalizePhone — Task 6; юнит-тесты веера —
    Wave 2, план 02). Этот план готовит раннер и настраивает alias; npm test должен существовать. При 0
    тестов на момент этой задачи vitest run завершается 0; реальный первый тест добавит Task 6.
  </action>
  <verify>
    <automated>npm test</automated>
  </verify>
  <acceptance_criteria>
    - `npm test` завершается кодом 0.
    - vitest.config.ts резолвит import из '@/lib/...' (alias настроен).
    - package.json scripts содержит "test".
  </acceptance_criteria>
  <done>npm test запускается и завершается успешно; alias @ резолвится в vitest.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: Типы лида и контракт FormState (lib/leads/types.ts)</name>
  <files>lib/leads/types.ts</files>
  <read_first>
    - data/equipment.ts (паттерн экспорта типов: EquipmentType union, Equipment type, `as const`)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§lib/leads/types.ts — точный целевой shape)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-07 — какие поля несёт лид; D-04/D-05 — FormState)
  </read_first>
  <behavior>
    - LeadPayloadFull имеет formType:'заявка', обязательные name/phone/sourcePage, опциональные comment/equipment/months/estimatedCost
    - LeadPayloadCallback имеет formType:'звонок', обязательные name/phone/sourcePage и НЕ имеет comment/equipment/months
    - LeadPayload — union этих двух; FormType = 'заявка' | 'звонок'
    - FormState — discriminated union по status с вариантами idle/success/error(message)/validation(errors)
  </behavior>
  <action>
    Создать lib/leads/types.ts (чистый TypeScript, без 'use client', без 'use server').
    Экспортировать: FormType ('заявка' | 'звонок'); LeadPayloadFull; LeadPayloadCallback; LeadPayload
    (union); FormState (discriminated union по полю status — варианты по контракту в <interfaces> выше:
    idle | success | error{message:string} | validation{errors:Record<string,string[]>}).
    Поля payload по D-07: name, phone, comment?, equipment? (slug), months? (number), estimatedCost?
    (string — уже отформатированная строка стоимости), sourcePage (string), formType (literal).
    Это единственный источник правды для FormState — Server Action в Wave 2 реэкспортирует отсюда,
    оркестратор и формы импортируют отсюда.
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - lib/leads/types.ts экспортирует LeadPayload, FormType, FormState (источник: grep "export type LeadPayload" и "export type FormState").
    - LeadPayloadCallback НЕ содержит поля comment/equipment/months (callback — только имя+телефон, LEAD-02).
    - npx tsc --noEmit завершается без ошибок.
  </acceptance_criteria>
  <done>Типы экспортированы, проект компилируется; FormState определён здесь как единый контракт.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 4: Zod-схемы с нормализацией телефона + форматтер сообщения (lib/leads/schema.ts, lib/leads/format.ts)</name>
  <files>lib/leads/schema.ts, lib/leads/format.ts</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Примеры кода — Zod-схема с normalizePhone; §Распространённые ошибки 5/6)
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§lib/leads/schema.ts — ключевые точки; импорт zod v4 без @types)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-08 нормализация; D-16 поля Sheets; D-17 копирайт ошибок)
    - .planning/phases/03-lead-capture-engine/03-UI-SPEC.md (§Copywriting Contract → Error States — точные тексты ошибок валидации)
    - lib/leads/types.ts (созданный в Task 3 — схема должна согласоваться с LeadPayload)
  </read_first>
  <behavior>
    - normalizePhone('8 (913) 123-45-67') → '+79131234567'
    - normalizePhone('+7 913 123 45 67') → '+79131234567'
    - normalizePhone('79131234567') → '+79131234567'
    - normalizePhone('9131234567') → '+79131234567' (10 цифр)
    - leadSchemaFull.safeParse валидной заявки → success, phone нормализован
    - leadSchemaFull.safeParse с телефоном '123' → failure, ошибка "Введите корректный номер телефона (РФ или Казахстан)"
    - leadSchemaFull.safeParse с пустым именем → failure, ошибка "Укажите имя"
    - leadSchemaCallback.safeParse с formType:'звонок' и name+phone → success
    - formatLeadMessage экранирует HTML-спецсимволы в name/comment (< > & не попадают как разметка)
  </behavior>
  <action>
    Создать lib/leads/schema.ts: импорт `import { z } from 'zod'` (Zod v4, без @types). Функция
    normalizePhone(raw): убрать всё кроме цифр; 11 цифр с ведущей 8 или 7 → '+7'+последние10; 10 цифр
    → '+7'+10; иначе вернуть как есть (refine отклонит). phoneSchema = z.string().min(1,'Укажите телефон')
    .transform(normalizePhone).refine(/^\+7\d{10}$/, 'Введите корректный номер телефона (РФ или Казахстан)').
    Экспортировать leadSchemaFull (formType: z.literal('заявка'); name: min(2,'Имя должно содержать не
    менее 2 символов') и проверка пустоты 'Укажите имя'; phone: phoneSchema; comment: max(500,'Комментарий
    не должен превышать 500 символов').optional(); equipment optional; months: z.coerce.number().int()
    .min(1).max(60).optional(); estimatedCost optional; sourcePage: default('/')) и leadSchemaCallback
    (formType: z.literal('звонок'); name; phone; sourcePage). Точные тексты ошибок — из UI-SPEC §Error States
    (перечислены в <acceptance_criteria> ниже как литералы).
    Honeypot НЕ в схеме — он проверяется в Server Action ДО parse (Wave 2).
    Создать lib/leads/format.ts: единый форматтер, потребляемый всеми адаптерами (DRY). Экспортировать
    escapeHtml(s) (заменяет & < > " на сущности — защита от инъекций в Telegram HTML и email html);
    formatLeadMessage(payload) → одна экранированная строка для Telegram parse_mode HTML (поля D-07: тип
    обращения, имя, телефон, комментарий, техника, срок, ориентир. стоимость, страница-источник);
    formatLeadText(payload) → plain-text без разметки (email text-часть); formatLeadHtml(payload) →
    экранированный html (email html-часть). Все имена полей по-русски (это уведомление менеджеру).
  </action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <acceptance_criteria>
    - lib/leads/schema.ts экспортирует leadSchemaFull, leadSchemaCallback, normalizePhone (источник grep).
    - lib/leads/format.ts экспортирует formatLeadMessage, formatLeadText, formatLeadHtml, escapeHtml.
    - Тексты ошибок валидации совпадают ДОСЛОВНО со следующими литералами (UI-SPEC §Error States):
        • пустое имя → "Укажите имя"
        • имя короче 2 символов → "Имя должно содержать не менее 2 символов"
        • пустой телефон → "Укажите телефон"
        • невалидный телефон → "Введите корректный номер телефона (РФ или Казахстан)"
        • слишком длинный комментарий → "Комментарий не должен превышать 500 символов"
    - formatLeadMessage пропускает name/comment через escapeHtml (источник: escapeHtml вызывается в formatLeadMessage и formatLeadHtml).
    - npx tsc --noEmit завершается без ошибок.
    (Поведенческая проверка normalizePhone — smoke-тестом в Task 6; полное покрытие схем — план 02, Wave 2.)
  </acceptance_criteria>
  <done>Схемы и форматтер экспортированы, типобезопасны; тексты ошибок дословно по контракту; PII экранируется перед композицией сообщений.</done>
</task>

<task type="auto">
  <name>Task 5: .env.local.example + .gitignore (плейсхолдеры каналов, D-13)</name>
  <files>.env.local.example, .gitignore</files>
  <read_first>
    - .planning/phases/03-lead-capture-engine/03-PATTERNS.md (§.env.local.example — точная структура)
    - .planning/phases/03-lead-capture-engine/03-RESEARCH.md (§Детали каналов — env vars каждого канала; §Ошибка 1 private_key; §Ошибка 7 имя листа)
    - .gitignore (подтвердить, что .env.local игнорируется; если нет — добавить)
  </read_first>
  <action>
    Создать .env.local.example с плейсхолдерами (пустые значения) для 3 активных каналов (D-18):
    Telegram (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID); Google Sheets (GOOGLE_SERVICE_ACCOUNT_EMAIL,
    GOOGLE_PRIVATE_KEY с примером многострочного значения в кавычках с литеральными \n,
    GOOGLE_SPREADSHEET_ID, GOOGLE_SHEET_NAME=Лиды по умолчанию — см. RESEARCH §Ошибка 7); Email/SMTP
    (EMAIL_SMTP_HOST, EMAIL_SMTP_PORT=465, EMAIL_SMTP_USER, EMAIL_SMTP_PASS, EMAIL_FROM, EMAIL_TO).
    Добавить закомментированный зарезервированный блок для MAX (MAX_BOT_TOKEN, MAX_CHAT_ID) с комментарием
    «отложено — D-18, адаптер не реализован, чистый шов для будущего включения» — чтобы шов был
    задокументирован, но канал выключен. Добавить шапку-комментарий: реальные токены добавляются при
    деплое (Фаза 5); без токена канал делает graceful skip (D-13). Проверить .gitignore: убедиться, что
    .env*.local (или .env.local) игнорируется; .env.local.example НЕ игнорируется (это шаблон в репо).
  </action>
  <verify>
    <automated>node -e "const fs=require('fs');const e=fs.readFileSync('.env.local.example','utf8');const g=fs.readFileSync('.gitignore','utf8');const need=['TELEGRAM_BOT_TOKEN','TELEGRAM_CHAT_ID','GOOGLE_SERVICE_ACCOUNT_EMAIL','GOOGLE_PRIVATE_KEY','GOOGLE_SPREADSHEET_ID','GOOGLE_SHEET_NAME','EMAIL_SMTP_HOST','EMAIL_SMTP_USER','EMAIL_SMTP_PASS','EMAIL_TO'];const miss=need.filter(k=>!e.includes(k));if(miss.length)throw new Error('missing env keys: '+miss.join(','));if(!/\.env.*local/.test(g))throw new Error('.env.local not gitignored');console.log('env-example OK')"</automated>
  </verify>
  <acceptance_criteria>
    - .env.local.example содержит все 10 проверяемых ключей 3 активных каналов (см. verify command).
    - GOOGLE_SHEET_NAME имеет дефолт Лиды (источник: строка GOOGLE_SHEET_NAME=Лиды в файле).
    - MAX-блок присутствует ТОЛЬКО как закомментированный зарезервированный шов (D-18) — не активные ключи.
    - .gitignore игнорирует .env.local (verify проверяет regex .env.*local).
    - verify-команда печатает "env-example OK".
  </acceptance_criteria>
  <done>Шаблон env с 3 активными каналами и зарезервированным MAX-швом создан; секреты не коммитятся.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 6: Wave-1 smoke-тест нормализации телефона (D-08, WARNING 1)</name>
  <files>__tests__/leads/normalize-phone.smoke.test.ts</files>
  <read_first>
    - lib/leads/schema.ts (Task 4 — экспорт normalizePhone; контракт нормализации D-08)
    - .planning/phases/03-lead-capture-engine/03-CONTEXT.md (D-08 — 8→+7, +7, 10-значный, 11-значный; РФ+КЗ)
    - vitest.config.ts (Task 2 — раннер настроен, alias @ резолвится)
  </read_first>
  <behavior>
    - normalizePhone('8 (913) 123-45-67') → '+79131234567' (ведущая 8, 11 цифр)
    - normalizePhone('+7 913 123 45 67') → '+79131234567' (уже +7, 11 цифр)
    - normalizePhone('79131234567') → '+79131234567' (ведущая 7, 11 цифр)
    - normalizePhone('9131234567') → '+79131234567' (10 цифр без кода)
  </behavior>
  <action>
    Создать __tests__/leads/normalize-phone.smoke.test.ts. Импорт { normalizePhone } из
    '@/lib/leads/schema' (alias настроен в Task 2). Один describe-блок с 4 it-кейсами строго по <behavior>
    выше — четыре формата входа D-08 (ведущая 8 11-значный, +7 11-значный, ведущая 7 11-значный, 10-значный
    без кода), каждый ожидает '+79131234567'. Это лёгкий Wave-1 smoke-тест: нетривиальная логика D-08 ловится
    рано, до того как Wave 2 добавит полное покрытие схем (план 02 Task 3). Не дублировать кейсы плана 02 —
    здесь только базовые 4 формата normalizePhone.
  </action>
  <verify>
    <automated>npm test</automated>
  </verify>
  <acceptance_criteria>
    - __tests__/leads/normalize-phone.smoke.test.ts импортирует normalizePhone из '@/lib/leads/schema'.
    - Содержит ровно 4 expect на normalizePhone, покрывающих 4 формата D-08 (источник: подсчёт expect/it-блоков).
    - npm test завершается 0 со всеми проходящими тестами.
  </acceptance_criteria>
  <done>Нормализация телефона (D-08) покрыта Wave-1 smoke-тестом из 4 кейсов; npm test зелёный — нетривиальная логика ловится рано.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| dev-машина → git-репозиторий | Секреты каналов не должны попасть в коммит (только плейсхолдеры) |
| visitor input (downstream) → schema | Сырой ввод телефона/имени/комментария проходит нормализацию и валидацию здесь определёнными схемами |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-01 | Information Disclosure | .env.local с реальными секретами | mitigate | Только .env.local.example с пустыми плейсхолдерами в репо; .env.local в .gitignore (Task 5) |
| T-03-02 | Tampering | Инъекция HTML/markdown через name/comment в исходящие сообщения | mitigate | escapeHtml в formatLeadMessage/formatLeadHtml — спецсимволы экранируются до композиции (Task 4) |
| T-03-03 | Tampering | Невалидный/злонамеренный телефонный ввод | mitigate | normalizePhone + Zod refine /^\+7\d{10}$/ — отклонение вне диапазона 10–11 цифр (Task 4, D-08); smoke-тест нормализации (Task 6) |
| T-03-SC | Tampering | npm install zod/googleapis/nodemailer/vitest | mitigate | Блокирующий human-verify чекпойнт (Task 1) — все пакеты [ASSUMED], верификация на npmjs.com |
</threat_model>

<verification>
- npm test завершается 0 (раннер работает; smoke-тест normalizePhone проходит — Task 6).
- npx tsc --noEmit без ошибок (типы и схема компилируются).
- .env.local.example содержит 3 активных канала; .env.local в .gitignore.
- normalizePhone и обе схемы экспортированы; тексты ошибок дословно совпадают с UI-SPEC §Error States.
</verification>

<success_criteria>
Контракты движка лида готовы для Wave 2: типы (LeadPayload, FormState), Zod-схемы с нормализацией
телефона (D-08, LEAD-04) + smoke-покрытие нормализации, экранированный форматтер (D-07, защита от
инъекций), env-шаблон 3 каналов (D-13, D-18), тест-раннер (D-15). Зависимости установлены после
блокирующего чекпойнта легитимности.
</success_criteria>

<output>
Create `.planning/phases/03-lead-capture-engine/03-01-SUMMARY.md` when done
</output>
