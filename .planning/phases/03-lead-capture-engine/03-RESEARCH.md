# Фаза 3: Lead Capture Engine — Исследование

**Дата исследования:** 2026-06-11
**Домен:** Server Actions, Lead Fan-out (Email / Telegram / MAX / Google Sheets), Forms, Privacy
**Общая уверенность:** HIGH по основным каналам, MEDIUM по MAX Bot API (новый сервис), HIGH по Next.js 15

---

<user_constraints>
## Ограничения (из CONTEXT.md)

### Зафиксированные решения

- **D-01:** Две формы: полная «Оставить заявку» (секция `#request` на главной, контракт `buildRequestHref`) + модалка «Заказать звонок». Оба входа — **один Server Action** с дискриминатором типа (`заявка` / `звонок`).
- **D-02:** Триггер модалки — плавающая sticky-кнопка на каждой странице, монтируется в `app/layout.tsx`.
- **D-03:** Успех — «Свяжемся в течение рабочего дня» (мягкое обещание без часов).
- **D-04:** Критерий успеха = ≥1 канал принял лид (семантика `Promise.allSettled`).
- **D-05:** Полный сбой всех 4 каналов — ошибка + прямой телефон `+7 993 290 1611`.
- **D-06:** Предзаполнение из калькулятора — read-only баннер; slug валидируется по `EQUIPMENT`.
- **D-07:** В уведомления уходит: техника + срок + ориентир. стоимость + тип обращения + страница-источник.
- **D-08:** Телефон — свободный ввод + нормализация (8/+7 → +7; РФ и Казахстан), 10–11 цифр.
- **D-09:** Honeypot + Zod-валидация на сервере; капча и rate-limit — не нужны на старте.
- **D-10:** Поля «без оператора» в форме нет.
- **D-11:** Согласие конклюдентное — текст под кнопкой «Нажимая „Отправить"...» + ссылка на `/privacy`.
- **D-12:** Страница `/privacy` создаётся в этой фазе; источник — `ms-piter.ru/privacy-policy`, адаптировать.
- **D-13:** env-плейсхолдеры + graceful skip на каждый канал; реальные токены добавляются в Фазе 5.
- **D-14:** Email + Google Sheets можно подключить реально раньше (у заказчика есть доступ).
- **D-15:** Dev-sink fallback (console/file) + юнит-тесты с моками на логику веера.
- **D-16:** Google Sheets — полный набор колонок без «статуса»: дата/время, тип обращения, имя, телефон, комментарий, техника, срок, ориентир. стоимость, страница-источник.
- **D-17:** Тексты форм пишет Claude (B2B, русский, без восклицаний по контракту UI-SPEC).

### Дискреция исполнителя

- Разметка/стиль модалки (анимация, focus-trap, закрытие по Escape/overlay).
- Структура Server Action (один с дискриминатором vs тонкие обёртки).
- Форма payload и формат сообщений Telegram/MAX/email.
- Dev-sink реализация, наличие и порог time-trap.
- Выбор email/Sheets-библиотек.
- Конкретные формулировки копирайта.

### Отложено (OUT OF SCOPE для фазы 3)

- Колонка «статус» в Sheets (мини-CRM).
- reCAPTCHA, rate-limit, обязательный чекбокс.
- Кликабельный tel: (Фаза 4, INFO-03).
- Реальные токены Telegram/MAX — Фаза 5.
- Финальный юридически заверенный текст политики.
</user_constraints>

<phase_requirements>
## Требования фазы

| ID | Описание | Обеспечение исследованием |
|----|----------|--------------------------|
| LEAD-01 | Форма «Оставить заявку»: имя и телефон обязательны, комментарий опционален | Server Action + Zod-схема + `useActionState`-паттерн |
| LEAD-02 | «Заказать звонок» — имя и телефон, кнопка на каждой странице | Модалка + плавающая кнопка в `app/layout.tsx` |
| LEAD-03 | Каждый лид одновременно → Google Sheets + email + Telegram + MAX через `Promise.allSettled` | Адаптеры каналов + оркестратор |
| LEAD-04 | Защита: honeypot + Zod на сервере | Паттерн honeypot + Zod-схема с нормализацией телефона |
</phase_requirements>

---

## Резюме

Фаза 3 — ядро конверсии всего проекта. Две формы лида (полная + быстрый звонок) отправляют данные через единый Next.js 15 Server Action с дискриминатором типа. Server Action оркестрирует веер из 4 каналов через `Promise.allSettled` — сбой одного канала не роняет остальные. Каждый канал читает токен из env и делает graceful skip при отсутствии, что обеспечивает dev-тестируемость без реальных кредов.

Наиболее исследованные риски: (1) MAX Bot API — реально работающий сервис, но требует регистрации ЮЛ/ИП на платформе MAX; REST API идентичен Telegram по структуре, но авторизация только через заголовок `Authorization: <token>`; получение `chat_id` требует webhook или long polling при первом старте бота. (2) Google Sheets `private_key` — критичный gotcha с `\n`. (3) Tailwind v4 caveat в client components: только hardcoded hex.

**Первичная рекомендация:** Для email использовать `nodemailer` с SMTP (не Resend) — у заказчика есть реальный SMTP-доступ по D-14, и nodemailer не требует внешнего сервиса. Для Sheets — `googleapis` напрямую (проверенная библиотека, совместима с Node.js). Для MAX — сырой `fetch` к `platform-api.max.ru` (нет смысла тянуть `@maxhub/max-bot-api` для одной задачи отправки уведомлений).

---

## Карта архитектурной ответственности

| Возможность | Первичный уровень | Вторичный уровень | Обоснование |
|-------------|-------------------|-------------------|-------------|
| Отображение формы, состояние pending/success/error | Browser (Client Component) | — | `useActionState` требует клиентского хука |
| Валидация на клиенте (длина, required) | Browser (HTML native) | — | Нативные атрибуты, прогрессивное улучшение |
| Валидация на сервере, защита от спама | API / Server Action | — | Zod + honeypot в 'use server' функции |
| Оркестрация 4 каналов, fan-out | API / Server Action | — | `Promise.allSettled` в серверном коде |
| Адаптеры каналов (Telegram, MAX, Email, Sheets) | API / Server Action | — | Все токены только в серверном env |
| Плавающая sticky-кнопка + модалка | Browser (Client Component) | Frontend Server (layout.tsx) | Монтаж в layout, управление состоянием на клиенте |
| Read-only баннер предзаполнения | Browser (Client Component) | — | Читает URLSearchParams на клиенте |
| Страница `/privacy` | Frontend Server (RSC) | — | Статический контент, серверный компонент |
| Google Sheets как хранилище | Database / Storage | API (через сервис-аккаунт) | Sheets — внешний datastores |

---

## Стандартный стек

### Ядро

| Библиотека | Версия | Назначение | Почему стандарт |
|-----------|--------|-----------|-----------------|
| `zod` | `4.4.3` [VERIFIED: npm registry] | Серверная валидация схемы лида, нормализация телефона | TypeScript-first, нулевая конфигурация, стандарт с Next.js 15 |
| `googleapis` | `173.0.0` [VERIFIED: npm registry] | Google Sheets API v4, append строк | Официальный Node.js-клиент Google, 10+ лет, сотни млн скачиваний |
| `nodemailer` | `8.0.11` [VERIFIED: npm registry] | SMTP email-канал | Стандарт для Node.js email с 2011; у заказчика есть SMTP-доступ (D-14) |

### Вспомогательные

| Библиотека | Версия | Назначение | Когда использовать |
|-----------|--------|-----------|-------------------|
| `@maxhub/max-bot-api` | `0.2.2` [VERIFIED: npm registry] | Официальный TS-клиент MAX Bot API | Опционально: если нужно больше, чем отправка; для просто `sendMessage` достаточно сырого `fetch` |
| `resend` | `6.12.4` [VERIFIED: npm registry] | Альтернатива email через API | Если SMTP недоступен/блокируется |

### Рассмотренные альтернативы

| Вместо | Можно использовать | Трейдофф |
|--------|-------------------|----------|
| `nodemailer` + SMTP | `resend` API | Resend проще настройка, но требует внешний сервис и API-ключ; SMTP лучше, когда есть свой ящик |
| `googleapis` | `google-spreadsheet` npm | `google-spreadsheet` удобнее синтаксис, но `googleapis` официален и стабильнее долгосрочно |
| Сырой `fetch` к MAX API | `@maxhub/max-bot-api` | Библиотека добавляет типы и удобство, но зависима (0.2.2, молодая); для одного метода `sendMessage` — оверкилл |

**Установка:**
```bash
npm install zod googleapis nodemailer
npm install --save-dev @types/nodemailer
```

**Проверка версий (выполнено):**
- `zod@4.4.3` — создан 2020-03-07, активно поддерживается [VERIFIED: npm registry]
- `googleapis@173.0.0` — создан 2012-09-18, официальный Google-клиент [VERIFIED: npm registry]
- `nodemailer@8.0.11` — создан 2011-01-21, 14+ лет [VERIFIED: npm registry]

---

## Аудит легитимности пакетов

> slopcheck не установлен (denied по политике sandbox). Все пакеты помечены как [ASSUMED] по имени, но верифицированы через npm registry и официальные источники. Планировщик добавляет checkpoint перед установкой.

| Пакет | Registry | Возраст | Source Repo | Статус |
|-------|----------|---------|-------------|--------|
| `zod` | npm | ~6 лет | github.com/colinhacks/zod | Approved — официальный, документирован на zod.dev |
| `googleapis` | npm | ~14 лет | github.com/googleapis/google-api-nodejs-client | Approved — официальная библиотека Google |
| `nodemailer` | npm | ~15 лет | github.com/nodemailer/nodemailer | Approved — стандарт Node.js email |
| `@maxhub/max-bot-api` | npm | ~1.3 года | github.com/max-messenger/max-bot-api-client-ts | [WARNING: молодой пакет, 0.2.2] — официальный репозиторий MAX, MIT, но используется только опционально |
| `@types/nodemailer` | npm | devDep | DefinitelyTyped | Approved |

**Пакеты удалены по SLOP:** нет  
**Пакеты с предупреждением:** `@maxhub/max-bot-api` — молодой, но это официальная библиотека самого MAX. Использовать только если нужен полноценный SDK; для просто `sendMessage` — рекомендован сырой `fetch`.

---

## Архитектурные паттерны

### Схема потока данных

```
Пользователь
    │
    ▼
[Client Component: LeadForm / CallbackModal]
    │  submit → FormData
    ▼
[Server Action: submitLead(formData)]
    │  1. Honeypot-проверка (поле присутствует → reject)
    │  2. Time-trap опционально (timestamp < 2–3 сек → reject)
    │  3. Zod.parse(schema) → нормализованный LeadPayload | ZodError
    │  4. ≥1 канал без graceful skip?
    ▼
[Promise.allSettled([
    sendEmail(payload),
    sendTelegram(payload),
    sendMax(payload),
    appendSheets(payload)
])]
    │
    ├─ results.some(r => r.status === 'fulfilled') → SUCCESS (D-04)
    │      ▼
    │   return { ok: true }  →  UI: «Свяжемся в течение рабочего дня»
    │
    └─ all rejected → FAILURE (D-05)
           ▼
        return { ok: false } → UI: «Не удалось отправить, позвоните: +7 993 290 1611»
```

### Рекомендуемая структура файлов

```
app/
├── actions/
│   └── submitLead.ts          # 'use server'; единый Server Action с дискриминатором
├── layout.tsx                 # монтаж FloatingCallButton + CallbackModal
├── page.tsx                   # главная; секция #request с LeadForm
├── privacy/
│   └── page.tsx               # RSC, статическая страница политики
lib/
├── leads/
│   ├── types.ts               # LeadPayload, LeadFormInput, FormState
│   ├── schema.ts              # Zod-схема + normalizePhone
│   ├── orchestrator.ts        # Promise.allSettled fan-out + success/fail logic
│   └── adapters/
│       ├── email.ts           # nodemailer SMTP
│       ├── telegram.ts        # fetch к api.telegram.org
│       ├── max.ts             # fetch к platform-api.max.ru
│       └── sheets.ts          # googleapis v4 append
components/
├── forms/
│   ├── LeadForm.tsx           # полная форма #request, client component
│   ├── CallbackForm.tsx        # компактная форма для модалки
│   ├── CalculatorBanner.tsx    # read-only баннер предзаполнения
│   └── FormSuccess.tsx
├── modal/
│   ├── CallbackModal.tsx       # client component, focus-trap, Escape/overlay
│   └── FloatingCallButton.tsx  # sticky fixed button
```

### Паттерн 1: Единый Server Action с дискриминатором типа

**Что:** Один `'use server'` файл, функция получает FormData с полем `formType: 'заявка' | 'звонок'`.  
**Когда использовать:** Когда два варианта формы отличаются только набором полей, но логика обработки и все 4 канала одни и те же.  
**Пример:**

```typescript
// app/actions/submitLead.ts
'use server'
import { z } from 'zod'
import { leadSchemaFull, leadSchemaCallback } from '@/lib/leads/schema'
import { orchestrateLead } from '@/lib/leads/orchestrator'

export type FormState = 
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string }
  | { status: 'validation'; errors: Record<string, string[]> }

export async function submitLead(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // Honeypot-проверка (поле должно быть пустым)
  if (formData.get('website')) return { status: 'error', message: 'Spam detected' }

  const formType = formData.get('formType') as string
  const schema = formType === 'звонок' ? leadSchemaCallback : leadSchemaFull

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'validation',
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>
    }
  }
  
  const result = await orchestrateLead(parsed.data)
  return result
}
```

### Паттерн 2: Оркестратор с `Promise.allSettled`

```typescript
// lib/leads/orchestrator.ts
import { sendEmail } from './adapters/email'
import { sendTelegram } from './adapters/telegram'
import { sendMax } from './adapters/max'
import { appendSheets } from './adapters/sheets'

export async function orchestrateLead(payload: LeadPayload): Promise<FormState> {
  const results = await Promise.allSettled([
    sendEmail(payload),
    sendTelegram(payload),
    sendMax(payload),
    appendSheets(payload),
  ])

  const anySuccess = results.some(r => r.status === 'fulfilled')

  // Логи для диагностики частичных сбоев
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.error(`Channel ${i} failed:`, r.reason)
    }
  })

  if (anySuccess) return { status: 'success' }
  return {
    status: 'error',
    message: 'Не удалось отправить заявку. Позвоните напрямую: +7 993 290 1611'
  }
}
```

### Паттерн 3: Graceful Skip + Dev Sink

```typescript
// lib/leads/adapters/telegram.ts
export async function sendTelegram(payload: LeadPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) {
    console.log('[dev-sink:telegram]', payload)  // D-15: dev sink
    return  // graceful skip — D-13
  }
  // ... реальный запрос
}
```

### Паттерн 4: `useActionState` в Client Component

```typescript
// components/forms/LeadForm.tsx
'use client'
import { useActionState } from 'react'
import { submitLead, type FormState } from '@/app/actions/submitLead'

const initialState: FormState = { status: 'idle' }

export function LeadForm() {
  const [state, action, pending] = useActionState(submitLead, initialState)

  if (state.status === 'success') {
    return <FormSuccess message="Свяжемся в течение рабочего дня" />
  }

  return (
    <form action={action}>
      {/* Honeypot — невидимое поле */}
      <input type="text" name="website" className="sr-only" tabIndex={-1} aria-hidden="true" />
      <input type="hidden" name="formType" value="заявка" />
      {/* ... поля формы */}
      <button
        type="submit"
        disabled={pending}
        style={{ backgroundColor: pending ? '#8899AA' : '#F26522' }}
      >
        {pending ? 'Отправляем...' : 'Отправить заявку'}
      </button>
      {state.status === 'error' && <p role="alert">{state.message}</p>}
    </form>
  )
}
```

### Анти-паттерны

- **Хранение токенов в client components или в process.env на клиенте:** `NEXT_PUBLIC_` переменные видны в браузере — все токены только без префикса, только в Server Actions / Route Handlers.
- **Использование `try/catch` вместо `Promise.allSettled`:** `try/catch` убивает независимость каналов — первая ошибка прерывает всё.
- **Использование CSS-переменных Tailwind v4 в client components:** `bg-[--primary]` не работает в Tailwind v4 клиентских компонентах — только hardcoded hex `bg-[#F26522]`.
- **Строгая телефонная маска на клиенте без серверной нормализации:** пользователь теряет лид из-за ввода «8 (913) 123-45-67».

---

## Детали каналов

### Канал 1: Telegram Bot API

[VERIFIED: Telegram Bot API документация, официальный сайт]

**Base URL:** `https://api.telegram.org/bot{token}/`  
**Endpoint sendMessage:** `POST https://api.telegram.org/bot{token}/sendMessage`  
**Авторизация:** токен встраивается в URL-путь (не заголовок)  
**Обязательные параметры:**
- `chat_id` — числовой ID чата/пользователя (отрицательный для групп)
- `text` — строка до 4096 символов

**Опциональные:**
- `parse_mode: 'HTML'` — для форматирования (жирный, курсив)

**Как получить chat_id:** отправить `/start` боту → сделать запрос `getUpdates` → взять `message.chat.id`.

**Env vars:**
```
TELEGRAM_BOT_TOKEN=123456:ABCdef...
TELEGRAM_CHAT_ID=-1001234567890
```

**Пример адаптера:**
```typescript
// lib/leads/adapters/telegram.ts
export async function sendTelegram(payload: LeadPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) { console.log('[dev-sink:telegram]', payload); return }

  const text = formatLeadMessage(payload)
  const res = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    }
  )
  if (!res.ok) throw new Error(`Telegram error: ${res.status}`)
}
```

---

### Канал 2: MAX Bot API

[VERIFIED: dev.max.ru/docs-api — официальная документация MAX]

**Важное ограничение:** создание и публикация бота требует **верифицированного профиля юрлица/ИП** на платформе `business.max.ru`. Физические лица не могут создавать публичных ботов. Это организационное требование, которое нужно выполнить до деплоя.

**Base URL:** `https://platform-api.max.ru`  
**Endpoint sendMessage:** `POST https://platform-api.max.ru/messages`  
**Авторизация:** **только через заголовок** `Authorization: {token}` (передача через query-параметры была отключена — критично!)  
**Параметры запроса (query):** `user_id` или `chat_id` (одно из двух обязательно)  
**Тело запроса (JSON):**
- `text` — до 4000 символов
- `format` — `"markdown"` или `"html"` (опционально)

**Как получить chat_id:**
- Через Webhook (подписка `POST /subscriptions`) — событие `bot_started` или `bot_added` содержит `chat_id`.
- Для получения нотификаций (не диалог с пользователем, а получение уведомлений) — нужно сначала начать диалог с ботом и получить `chat_id` через long polling / webhook.

**Env vars:**
```
MAX_BOT_TOKEN=AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw
MAX_CHAT_ID=1234567890
```

**Пример адаптера:**
```typescript
// lib/leads/adapters/max.ts
export async function sendMax(payload: LeadPayload): Promise<void> {
  const token = process.env.MAX_BOT_TOKEN
  const chatId = process.env.MAX_CHAT_ID
  if (!token || !chatId) { console.log('[dev-sink:max]', payload); return }

  const text = formatLeadMessage(payload)
  const res = await fetch(
    `https://platform-api.max.ru/messages?chat_id=${chatId}`,
    {
      method: 'POST',
      headers: {
        'Authorization': token,          // ← НЕ query-параметр, только заголовок
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text, format: 'markdown' }),
    }
  )
  if (!res.ok) throw new Error(`MAX error: ${res.status}`)
}
```

**Rate limit:** максимум 30 RPS к `platform-api.max.ru` [VERIFIED: dev.max.ru/docs-api]

**Официальная TypeScript-библиотека:** `@maxhub/max-bot-api` v0.2.2 (npm: `@maxhub/max-bot-api`, репозиторий: `max-messenger/max-bot-api-client-ts`). [VERIFIED: GitHub official org] Версия 0.2.2, молодая (создана 2025-03-27). Для просто отправки уведомлений — использовать сырой `fetch` по соображениям минимализма.

---

### Канал 3: Google Sheets

[VERIFIED: googleapis npm, официальный Google Node.js клиент]

**Паттерн:** Service Account → googleapis → `spreadsheets.values.append`

**Критичный gotcha с `private_key`:** JSON из env содержит `\n` как двух-символьную escape-последовательность. Node.js не разворачивает их автоматически. **Обязательно:**

```typescript
const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')
```

Без этого: `Error: error:0906D06C:PEM routines:PEM_read_bio:no start line`.

**Грабли с именем листа:** в русскоязычном Google Sheets имя листа по умолчанию `Лист1`, а не `Sheet1`. При создании таблицы с первым листом нужно уточнить у заказчика или переименовать на английский.

**Env vars:**
```
GOOGLE_SERVICE_ACCOUNT_EMAIL=bot@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=1BxiMVs0XRA...
GOOGLE_SHEET_NAME=Лиды
```

**Пример адаптера:**
```typescript
// lib/leads/adapters/sheets.ts
import { google } from 'googleapis'

export async function appendSheets(payload: LeadPayload): Promise<void> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')  // ← КРИТИЧНО
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? 'Лиды'
  
  if (!email || !key || !spreadsheetId) {
    console.log('[dev-sink:sheets]', payload)
    return  // graceful skip
  }

  const auth = new google.auth.GoogleAuth({
    credentials: { client_email: email, private_key: key },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  const row = [
    new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Omsk' }),
    payload.formType,       // заявка | звонок
    payload.name,
    payload.phone,
    payload.comment ?? '',
    payload.equipment ?? '',
    payload.months ?? '',
    payload.estimatedCost ?? '',
    payload.sourcePage,
  ]

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:I`,
    valueInputOption: 'RAW',
    requestBody: { values: [row] },
  })
}
```

**Колонки по D-16:** дата/время, тип обращения, имя, телефон, комментарий, техника, срок, ориентир. стоимость, страница-источник.

---

### Канал 4: Email (nodemailer + SMTP)

[VERIFIED: npm registry — nodemailer v8.0.11]

**Выбор nodemailer vs Resend:** D-14 говорит, что у заказчика есть реальный email-доступ «пораньше». nodemailer работает с любым SMTP (Gmail, Yandex, корпоративный). Resend требует отдельную регистрацию API-ключа. Рекомендован `nodemailer`.

**Env vars:**
```
EMAIL_SMTP_HOST=smtp.yandex.ru
EMAIL_SMTP_PORT=465
EMAIL_SMTP_USER=noreply@company.ru
EMAIL_SMTP_PASS=password
EMAIL_FROM=noreply@company.ru
EMAIL_TO=manager@company.ru
```

**Пример адаптера:**
```typescript
// lib/leads/adapters/email.ts
import nodemailer from 'nodemailer'

export async function sendEmail(payload: LeadPayload): Promise<void> {
  const host = process.env.EMAIL_SMTP_HOST
  const port = Number(process.env.EMAIL_SMTP_PORT ?? 465)
  const user = process.env.EMAIL_SMTP_USER
  const pass = process.env.EMAIL_SMTP_PASS
  const to = process.env.EMAIL_TO
  
  if (!host || !user || !pass || !to) {
    console.log('[dev-sink:email]', payload)
    return  // graceful skip
  }

  const transporter = nodemailer.createTransport({
    host, port, secure: port === 465,
    auth: { user, pass },
  })

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? user,
    to,
    subject: `Новая заявка: ${payload.formType} — ${payload.name}`,
    text: formatLeadText(payload),
    html: formatLeadHtml(payload),
  })
}
```

---

## Что не нужно делать самостоятельно

| Проблема | Не строить | Использовать | Почему |
|----------|-----------|-------------|--------|
| Валидация и типы формы | Ручная валидация | `zod` | Нормализация, типы, вложенные ошибки |
| Состояние формы (pending/success/error) | Собственный state | `useActionState` (React 19) | Встроено в React 19, прогрессивное улучшение |
| Google Sheets API | Ручные HTTP-запросы к Sheets REST | `googleapis` | Авторизация service account, retry, типы |
| Email | Собственная SMTP-обёртка | `nodemailer` | STARTTLS, attachments, retry, кодировки |
| Фокус-трап в модалке | Ручной обход DOM | CSS `inert` attribute + нативный `<dialog>` или ручной focus-trap | Нативный `<dialog>` обрабатывает focus management встроенно |

**Ключевой инсайт:** Telegram и MAX не требуют библиотек — оба принимают простой JSON через fetch. Сложность здесь — оркестрация и надёжность, не интеграция.

---

## Распространённые ошибки

### Ошибка 1: `private_key` без `.replace(/\\n/g, '\n')`
**Что идёт не так:** Sheets-авторизация падает с `error:0906D06C:PEM routines`.  
**Почему:** env хранит `\n` как два символа `\` и `n`, а не реальный символ перевода строки.  
**Как избежать:** Всегда `.replace(/\\n/g, '\n')` при чтении из `process.env`.  
**Признак:** ошибка PEM при инициализации `GoogleAuth`.

### Ошибка 2: Токен MAX Bot API передаётся как query-параметр
**Что идёт не так:** 401 Unauthorized.  
**Почему:** MAX отключил поддержку query-параметров для токена (задокументировано в docs-api).  
**Как избежать:** только `Authorization: {token}` в заголовке.  
**Признак:** HTTP 401 при правильном токене.

### Ошибка 3: CSS-переменные Tailwind v4 в client components
**Что идёт не так:** цвет не применяется, выглядит как `text-[--color-primary]` → прозрачный/дефолтный.  
**Почему:** Tailwind v4 не инжектирует CSS-переменные в client-side bundle так же, как в SSR.  
**Как избежать:** только `bg-[#F26522]`, `text-[#0F2A47]` (hardcoded hex).  
**Признак:** кнопка выглядит корректно в SSR, сбоит при гидрации.

### Ошибка 4: Модалка без фокус-трапа и без `aria-modal`
**Что идёт не так:** скринридеры и Tab-навигация вылетают из модалки в фоновый контент.  
**Почему:** HTML `<dialog>` без JS-фокус-трапа не ограничивает Tab автоматически (только нативный `HTMLDialogElement.showModal()` делает это встроенно).  
**Как избежать:** использовать `<dialog>` с `showModal()` (встроенный focus-trap) или реализовать ручной трап через `keydown` + `querySelectorAll(focusable)`.  
**Признак:** Tab-клавиша уходит на элементы под оверлеем.

### Ошибка 5: Успех только при всех 4 удачных каналах
**Что идёт не так:** MAX упал → пользователь видит ошибку, хотя email и Telegram приняли лид.  
**Почему:** разработчик использует `Promise.all` вместо `Promise.allSettled`.  
**Как избежать:** только `Promise.allSettled`, критерий успеха = `results.some(r => r.status === 'fulfilled')`.

### Ошибка 6: `buildRequestHref` с фрагментом раньше query
**Что идёт не так:** URL `/?#request?equipment=crane` → браузер игнорирует query после фрагмента.  
**Почему:** RFC: фрагмент завершает URL, query после него не парсится.  
**Как избежать:** контракт CR-01 из Фазы 2 — query ДО фрагмента: `/?equipment=crane&months=3#request`. Функция `buildRequestHref` уже реализует это правильно — не переписывать.

### Ошибка 7: Название листа Google Sheets
**Что идёт не так:** `Error: Unable to parse range: Sheet1!A:I`.  
**Почему:** в русскоязычном Google Sheets лист называется `Лист1`, а не `Sheet1`.  
**Как избежать:** env-переменная `GOOGLE_SHEET_NAME`, дефолт `'Лиды'`; при деплое уточнить у заказчика реальное имя.

---

## Примеры кода

### Zod-схема с нормализацией телефона

```typescript
// lib/leads/schema.ts
import { z } from 'zod'

// Нормализация: 8... или +7... → +7 (XXX) XXX-XX-XX
// D-08: РФ и Казахстан оба +7
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  // 11 цифр начиная с 8 или 7 → +7 + последние 10
  if (digits.length === 11 && (digits[0] === '8' || digits[0] === '7')) {
    return '+7' + digits.slice(1)
  }
  // 10 цифр → +7 + 10 цифр
  if (digits.length === 10) return '+7' + digits
  return raw  // вернуть как есть, Zod дальше отклонит
}

const phoneSchema = z
  .string()
  .min(1, 'Укажите телефон')
  .transform(normalizePhone)
  .refine(
    (v) => /^\+7\d{10}$/.test(v),
    'Некорректный номер телефона (РФ или Казахстан)'
  )

export const leadSchemaFull = z.object({
  formType: z.literal('заявка'),
  name: z.string().min(2, 'Укажите имя').max(100),
  phone: phoneSchema,
  comment: z.string().max(500).optional(),
  equipment: z.string().optional(),  // slug, валидируется отдельно по EQUIPMENT
  months: z.coerce.number().int().min(1).max(60).optional(),
  estimatedCost: z.string().optional(),
  sourcePage: z.string().default('/'),
  // Honeypot — должно быть ПУСТЫМ (проверяется до parse)
  // website: z.string().max(0)  ← проверяется до Zod в Server Action
})

export const leadSchemaCallback = z.object({
  formType: z.literal('звонок'),
  name: z.string().min(2, 'Укажите имя').max(100),
  phone: phoneSchema,
  sourcePage: z.string().default('/'),
})

export type LeadPayload = z.infer<typeof leadSchemaFull> | z.infer<typeof leadSchemaCallback>
```

### Модалка с нативным `<dialog>`

```typescript
// components/modal/CallbackModal.tsx
'use client'
import { useEffect, useRef } from 'react'

interface CallbackModalProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
}

export function CallbackModal({ isOpen, onClose, children }: CallbackModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      dialog.showModal()  // встроенный focus-trap, блокирует фон
    } else {
      dialog.close()
    }
  }, [isOpen])

  // Закрытие по Escape (нативное для <dialog>) + по оверлею
  const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleClick}
      aria-modal="true"
      aria-labelledby="modal-title"
      // Tailwind v4 caveat: hardcoded hex
      style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '32px' }}
    >
      {children}
    </dialog>
  )
}
```

---

## Политика конфиденциальности `/privacy` (152-ФЗ)

[VERIFIED: ms-piter.ru/privacy-policy — прочитан источник D-12]

**Структура из источника (12 разделов, полная, современная, апрель 2026):**

1. Общие положения (Политика, законодательная база: 152-ФЗ, 149-ФЗ)
2. Оператор персональных данных (название организации, ИНН, КПП, ОГРН, адрес)
3. Персональные данные (ФИО, телефон, email, IP, cookies, данные устройства)
4. Цели обработки (обработка заявок, предоставление услуг, аналитика, уведомления)
5. Правовые основания (согласие субъекта, исполнение договора, требования законодательства)
6. Условия обработки и хранения (срок = пока нужно для целей; территория РФ)
7. Передача третьим лицам (госорганы, партнёры, платёжные системы — без онлайн-оплаты последнее не актуально)
8. Cookies (корректная работа, аналитика)
9. Права пользователя (получение, уточнение, блокировка, удаление, отзыв согласия)
10. Защита данных (организационные и технические меры)
11. Изменение политики (оператор вправе изменять)
12. Контактная информация

**Что нужно заменить при адаптации:**
- Раздел 2: название компании, ИНН, КПП, ОГРН, юр. адрес → реквизиты заказчика (финальная версия подтверждается заказчиком/юристом по D-12)
- Раздел 7: убрать «платёжные системы» (онлайн-оплаты нет)
- Раздел 12: email и телефон заказчика

**Конклюдентное согласие (D-11):**
```
Нажимая «Отправить заявку», вы соглашаетесь с обработкой персональных данных 
в соответствии с <a href="/privacy">Политикой конфиденциальности</a>.
```

---

## Проверка окружения

> Фаза 3 не требует новых external services — все интеграции идут через HTTPS API с токенами в env.

| Зависимость | Требуется для | Доступно | Версия | Запасной вариант |
|-------------|--------------|----------|--------|-----------------|
| Node.js >= 18 | Server Actions, googleapis | ✓ | Next.js 15 требует | — |
| npm | Установка пакетов | ✓ | Текущий в проекте | — |
| SMTP-сервер | Email-канал | [ASSUMED] | — | Dev-sink при отсутствии |
| Google Sheets API | Sheets-канал | [ASSUMED] | — | Dev-sink при отсутствии |
| Telegram Bot | Telegram-канал | [ASSUMED] | — | Dev-sink при отсутствии |
| MAX Bot (ЮЛ/ИП) | MAX-канал | [ASSUMED] | — | Dev-sink при отсутствии |

**Блокирующих зависимостей нет:** все каналы имеют graceful skip (D-13).  
**Важно для деплоя:** MAX Bot требует регистрации организации на `business.max.ru` — это организационный шаг, не технический.

---

## State of the Art

| Старый подход | Текущий подход | Когда изменился | Влияние |
|---------------|----------------|-----------------|---------|
| `useFormState` (React-экспериментальный) | `useActionState` (React 19 stable) | React 19 / Next.js 15 | Переименован; импорт из `react`, не `react-dom` |
| `@types/zod` / Zod v3 | Zod v4 (TypeScript-first, нет @types) | Zod 4.x (2025) | Нет отдельного @types; новый API `.safeParse` обратно совместим |
| Telegram: токен в query-параметре | MAX: токен только в заголовке `Authorization` | MAX API 2025-2026 | MAX отключил query-параметры; для MAX нужен заголовок |
| Long Polling как основной способ для MAX | Webhook для production | MAX API docs (2026) | Long Polling ограничен по скорости и сроку хранения |

**Устаревшее:**
- `useFormState` из `react-dom/server` → заменён на `useActionState` из `react`
- Передача токена MAX через `?access_token=` → отключено, используй `Authorization: {token}`
- Zod v3 `z.string().min(1)` → в Zod v4 API идентичен, но пакет `zod` уже включает типы

---

## Лог предположений

| # | Утверждение | Раздел | Риск при ошибке |
|---|------------|--------|-----------------|
| A1 | У заказчика есть рабочий SMTP для email (Yandex, Gmail или корпоративный) | Канал Email | Если SMTP недоступен — использовать Resend |
| A2 [VERIFIED 2026-06-11] | Создать бота в MAX может ТОЛЬКО верифицированный профиль юрлица/ИП — резидент РФ. Физлица, самозанятые, нерезиденты к созданию ботов не допускаются (источники: офиц. dev.max.ru/docs/maxbusiness/connection; habr.com/ru/articles/951326; blog.albato.ru). Нюанс: часть источников авг–ноя 2025 сообщала, что на старте доступны только юрлица РФ (ИП ещё нет) — если заказчик ИП, проверить доступ напрямую. | Канал MAX | Заказчик — физлицо ИЛИ только не-РФ юрлицо (напр. казахстанское) ⇒ MAX-канал недоступен; остальные 3 канала несут лид через graceful skip (D-13) |
| A3 | Google Sheets листа называется `Лиды` или `Лист1` (не `Sheet1`) | Канал Sheets | Если другое имя — ошибка range при append |
| A4 | Telegram-бот создаётся через BotFather стандартным способом | Канал Telegram | Если используется корпоративный Telegram Business API — другой flow |
| A5 | Реквизиты заказчика для политики конфиденциальности будут предоставлены заказчиком | `/privacy` | Без реквизитов политика содержит заглушки — финальная версия подтверждается заказчиком/юристом |

**Пустой лог:** нет — см. выше.

---

## Открытые вопросы (RESOLVED)

1. **Реквизиты заказчика для `/privacy`**
   - Что известно: структура политики готова, источник изучен
   - Неясно: ИНН/КПП/ОГРН/адрес/email заказчика
   - Рекомендация: Claude генерирует страницу с заглушками `[НАЗВАНИЕ КОМПАНИИ]`, `[ИНН]`, заказчик вписывает перед публикацией
   - **RESOLVED:** плейсхолдеры `[НАЗВАНИЕ КОМПАНИИ]`/`[ИНН]`/`[КОНТАКТЫ]` реализованы в плане 03-05 (app/privacy/page.tsx); заказчик вписывает реальные реквизиты перед публикацией.

2. **Имя листа в Google Sheets**
   - Что известно: в русскоязычных Sheets по умолчанию `Лист1`, не `Sheet1`
   - Неясно: реальное имя листа в таблице заказчика
   - Рекомендация: env-переменная `GOOGLE_SHEET_NAME` с дефолтом `'Лиды'`; инструкция в README
   - **RESOLVED:** env `GOOGLE_SHEET_NAME` с дефолтом `Лиды` реализована в адаптере Sheets (план 03-02) и плейсхолдере .env.local.example (план 03-01).

3. **Как заказчик будет получать уведомления в MAX**
   - Что известно: бота создаёт ТОЛЬКО верифицированное юрлицо/ИП — резидент РФ (физлицо нельзя, подтверждено 2026-06-11). Флоу: business.max.ru → верификация (Госуслуги / банк Alfa ID, Т-Business ID / ручная до 4 раб. дней) → @MasterBot `/create` → токен. До 5 ботов на организацию.
   - Неясно: есть ли у заказчика РФ-юрлицо/ИП и пройдена ли верификация на платформе MAX (казахстанское юрлицо как нерезидент РФ — не подойдёт)
   - Рекомендация: MAX-канал реализуется технически (graceful skip), включается при деплое после верификации; если РФ-юрлица/ИП нет — канал остаётся выключенным, лид несут email + Telegram + Sheets
   - **RESOLVED:** MAX НЕ реализуется в этой фазе (D-18, graceful skip) — оркестратор расширяем по списку каналов (план 03-02); MAX включается позже отдельным адаптером без переписывания.

4. **Таймзона для timestamp в Google Sheets**
   - Что известно: компания работает в Омске (+6), Якутии (+9), Казахстане (+5/+6)
   - Неясно: в какой timezone записывать timestamp
   - Рекомендация: UTC + отдельная колонка с локальным временем Омск (Asia/Omsk), либо ISO-строка
   - **RESOLVED:** timestamp форматируется как `ru-RU` с `timeZone: Asia/Omsk` в адаптере Sheets (план 03-02).

---

## Источники

### Первичные (HIGH)
- `dev.max.ru/docs-api` — API MAX: endpoint `POST /messages`, авторизация заголовком, rate limit 30 RPS, форматирование
- `dev.max.ru/docs/chatbots/bots-coding/prepare` — токен бота, регистрация, процесс создания
- `github.com/max-messenger/max-bot-api-client-ts` — официальная TypeScript-библиотека MAX, имя npm-пакета
- `ms-piter.ru/privacy-policy` — источник структуры политики конфиденциальности 152-ФЗ (12 разделов)
- npm registry — версии и даты публикации: `zod@4.4.3`, `googleapis@173.0.0`, `nodemailer@8.0.11`, `resend@6.12.4`, `@maxhub/max-bot-api@0.2.2`
- Telegram Bot API docs — `https://api.telegram.org/bot{token}/sendMessage` pattern
- AGARU lesson notes (verified прецедент) — `private_key .replace(/\\n/g, '\n')`, имя листа `Лист1`

### Вторичные (MEDIUM)
- `engineering.udacity.com/mastering-forms-in-next-js-15-and-react-19-e3d2d783946b` — `useActionState` паттерн, Jan 2025
- leerob (Next.js DevRel) YouTube — Forms with React 19 and Next.js, Dec 2024
- `resend.com/nextjs` — подтверждение совместимости Resend с App Router Server Actions

### Третичные (LOW — для дополнительного контекста)
- makerkit.dev/blog/tutorials/secure-nextjs-server-actions — паттерны безопасности Server Actions

---

## Метаданные

**Разбивка уверенности:**
- Стандартный стек (zod, googleapis, nodemailer): HIGH — верифицировано через npm registry + официальные репозитории
- MAX Bot API: MEDIUM-HIGH — официальная документация найдена, endpoint верифицирован; организационные требования (ЮЛ/ИП) помечены как [ASSUMED]
- Telegram Bot API: HIGH — стандарт, многократно верифицирован в тренировочных данных + веб-поиск
- Next.js 15 Server Actions / useActionState: HIGH — официальные источники + Jan 2025 статья
- Политика конфиденциальности 152-ФЗ: HIGH — источник ms-piter.ru прочитан напрямую
- Архитектура веера: HIGH — паттерн верифицирован прямым прецедентом из AGARU

**Дата исследования:** 2026-06-11  
**Действительно до:** 2026-07-11 (стабильный стек; MAX API может обновиться — проверить перед деплоем)
