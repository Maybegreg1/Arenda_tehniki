# Roadmap: Аренда Техники

## Overview

От пустой визитки к B2B лид-машине: шесть фаз последовательно собирают фундамент (Next.js + дизайн-система), затем каталог с калькулятором, затем весь движок захвата заявок, затем контент доверия и информацию, затем сквозной дизайн-полиш, и завершают SEO-оптимизацией и деплоем на VPS.

## Phases

- [x] **Phase 1: Foundation** - Next.js проект, дизайн-система navy + orange, адаптивный layout-shell
- [x] **Phase 2: Catalog & Calculator** - Статический каталог техники и онлайн-калькулятор стоимости (completed 2026-06-11)
- [x] **Phase 3: Lead Capture Engine** - Все формы заявок, Server Actions, интеграции (email / Telegram / Sheets; MAX отложен — CONTEXT D-18) (completed 2026-06-11)
- [x] **Phase 4: Trust & Content** - Блок доверия, условия аренды, география, контакты (completed 2026-06-12)
- [ ] **Phase 5: Design Polish** - Сквозной визуальный апгрейд: поднять планку выше функционального baseline (hero-визуал, фото, иерархия, микровзаимодействия) перед боевым доменом
- [ ] **Phase 6: SEO & Deployment** - Meta-теги, Docker + Caddy на VPS, домен и HTTPS

## Phase Details

### Phase 1: Foundation

**Goal**: Работающий каркас сайта с дизайн-системой, который открывается на любом устройстве
**Depends on**: Nothing (first phase)
**Requirements**: TECH-03
**Success Criteria** (what must be TRUE):

  1. Сайт открывается в браузере и отображает корректный layout на мобильном (375 px) и десктопе (1280 px)
  2. Тёмно-синяя (#0F2A47) + оранжевая (#F26522) гамма из UI-SPEC применена через токены Tailwind v4 (@theme inline + :root) / hardcoded hex
  3. Header с логотипом и nav и footer присутствуют на каждой странице

**Plans**: 3 plans
Plans:
**Wave 1**

- [x] 01-01-PLAN.md — Scaffold Next.js 15 + Tailwind v4, design tokens, layout shell, ButtonPrimary, placeholder home (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-02-PLAN.md — Sticky Header: logo, desktop nav, accessible mobile hamburger, CTA, scroll shadow (wave 2)
- [x] 01-03-PLAN.md — Footer: 3-col desktop / stacked mobile + darker copyright bar (wave 2)

**UI hint**: yes

### Phase 2: Catalog & Calculator

**Goal**: Посетитель может изучить технику и получить ориентировочную стоимость аренды
**Depends on**: Phase 1
**Requirements**: CAT-01, CAT-02, CAT-03, CALC-01, CALC-02
**Success Criteria** (what must be TRUE):

  1. Посетитель видит каталог, сгруппированный по типу (Краны / Буровые / Спецтехника)
  2. Карточка техники показывает фото, характеристики и ориентировочную цену
  3. Калькулятор рассчитывает стоимость по выбранным параметрам (единица техники × срок; оператор включён в цену)
  4. Из калькулятора и карточки можно перейти к форме заявки

**Plans**: 4 plans
Plans:

**Wave 1**

- [x] 02-01-PLAN.md — Источник данных equipment.ts + UI-примитивы (ButtonPrimary href, ButtonSecondary, globals.css) (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 02-02-PLAN.md — EquipmentCard (фото/характеристики/цена/CTA) + CatalogEmptyState (wave 2)
- [x] 02-03-PLAN.md — Detail-страницы /catalog/[slug]: SSG + уникальные метаданные + 404 (wave 2)

**Wave 3** *(blocked on Wave 1 + Wave 2)*

- [x] 02-04-PLAN.md — Калькулятор стоимости + страница каталога /catalog (группы + калькулятор) (wave 3)

**UI hint**: yes

### Phase 3: Lead Capture Engine

**Goal**: Каждый лид надёжно фиксируется во всех активных каналах одновременно (v1 — 3 канала; MAX отложен, CONTEXT D-18)
**Depends on**: Phase 2
**Requirements**: LEAD-01, LEAD-02, LEAD-03, LEAD-04
**Success Criteria** (what must be TRUE):

  1. Посетитель может оставить заявку (имя + телефон + комментарий) — данные уходят в Google Sheets, email и Telegram одновременно через `Promise.allSettled` (MAX отложен — CONTEXT D-18; архитектура расширяема)
  2. Кнопка «Заказать звонок» присутствует на каждой странице и принимает имя + телефон
  3. Сбой одного канала (например Telegram) не теряет лид в остальных активных каналах
  4. Honeypot-поле и Zod-валидация блокируют спам-заявки до записи в каналы

**Plans**: 5 plans

Plans:

**Wave 1**

- [x] 03-01-lead-contracts-PLAN.md — Контракты движка: типы, Zod-схема + нормализация телефона, форматтер, env-шаблон, тест-раннер (wave 1)
- [x] 03-05-privacy-page-PLAN.md — Страница /privacy (152-ФЗ, 12 разделов, плейсхолдеры реквизитов) (wave 1)

**Wave 2** *(blocked on Wave 1)*

- [x] 03-02-channel-fanout-PLAN.md — Адаптеры email/Telegram/Sheets + оркестратор Promise.allSettled + Server Action + юнит-тесты (wave 2)

**Wave 3** *(blocked on Wave 2)*

- [x] 03-03-lead-form-PLAN.md — Полная форма заявки #request + баннер калькулятора + состояния успеха/сбоя (wave 3)
- [x] 03-04-callback-modal-PLAN.md — Модалка «Заказать звонок» + плавающая кнопка на каждой странице (wave 3)

### Phase 4: Trust & Content

**Goal**: Посетитель понимает, кому доверяет, на каких условиях и как связаться
**Depends on**: Phase 3
**Requirements**: TRUST-01, INFO-01, INFO-02, INFO-03
**Success Criteria** (what must be TRUE):

  1. Блок преимуществ отображает 4 ключевых аргумента: 30+ лет, техника в собственности, замена при поломке, без залога/предоплата (⚠️ «оператор включён» снят — D-22 supersedes; оператор убран с сайта)
  2. Блок условий аренды показывает минимальный срок (месяц), предоплату без залога и отдельную доставку
  3. Посетитель видит географию присутствия (Западная Сибирь, Казахстан, Якутия) и базы (Омск, Бестях, Семипалатинск; точные адреса — TODO заказчика)
  4. Телефон кликабелен (tel: ссылка) на всех страницах (через Footer) + email (mailto:) в #contacts

**Plans**: 4 plans

Plans:

**Wave 1**

- [x] 04-01-PLAN.md — Контактные константы: CONTACT_EMAIL-плейсхолдер + обобщение телефонных констант (единый источник, D-25/D-27) (wave 1)

**Wave 2** *(blocked on Wave 1)*

- [x] 04-02-PLAN.md — Чистка навигации (убрать /about, Контакты → /#contacts) + tel:/mailto: в Footer на всех страницах (D-20/D-26, INFO-03) (wave 2)
- [x] 04-03-PLAN.md — Секции главной выше формы: Преимущества (4 факта, TRUST-01) + Условия аренды (INFO-01), порядок D-21 (wave 2)

**Wave 3** *(blocked on Wave 2 — общий app/page.tsx)*

- [x] 04-04-PLAN.md — Секция География+Контакты (#contacts, INFO-02/03) + заполнение колонки «Доверие 45%» в #request (D-21/D-24) (wave 3)

**UI hint**: yes

### Phase 5: Design Polish

**Goal**: Поднять визуальную планку всего сайта выше функционального UI-SPEC baseline — целостный, современный, премиальный B2B-вид перед выходом на боевой домен
**Depends on**: Phase 4 (полируем, когда весь контент на месте — иначе переделка)
**Requirements**: DESIGN-01
**Success Criteria** (what must be TRUE):

  1. Главная и ключевые страницы имеют выраженную визуальную иерархию и ритм (hero-визуал, секции доверия, формы) — не «голый» baseline
  2. Реальные фото техники/объектов и графика заменяют плейсхолдеры там, где это усиливает доверие
  3. Согласованные микровзаимодействия (hover, focus, transitions) и единые отступы/типографика по всем страницам
  4. Сквозной визуальный аудит: мобильный (375px) и десктоп (1280px) выглядят отполированно, без рассинхрона компонентов

**Plans**: TBD
**UI hint**: yes

### Phase 6: SEO & Deployment

**Goal**: Сайт доступен по боевому домену с HTTPS и индексируется Яндексом
**Depends on**: Phase 5
**Requirements**: TECH-01, TECH-02
**Success Criteria** (what must be TRUE):

  1. Каждая страница каталога имеет уникальный `<title>` и `<meta name="description">` с региональными ключами
  2. Сайт открывается по боевому домену (punycode кириллики) через HTTPS без предупреждений
  3. Docker-контейнер запускается на VPS командой `docker compose up -d` без ошибок

**Plans**: TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 3/3 | ✓ Complete | 2026-06-10 |
| 2. Catalog & Calculator | 4/4 | Complete    | 2026-06-11 |
| 3. Lead Capture Engine | 5/5 | Complete    | 2026-06-11 |
| 4. Trust & Content | 4/4 | Complete   | 2026-06-12 |
| 5. Design Polish | 0/TBD | Not started | - |
| 6. SEO & Deployment | 0/TBD | Not started | - |
