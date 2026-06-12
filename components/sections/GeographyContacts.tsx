import { MapPin, Phone, Mail } from 'lucide-react';
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CONTACT_EMAIL,
} from '@/lib/leads/constants';

/**
 * GeographyContacts — секция «География и контакты».
 * Server Component. Без «use client».
 *
 * INFO-02 (D-24): Регионы — Западная Сибирь, Казахстан, Якутия.
 *                 Базы — Омск, Бестях, Семипалатинск (город-уровень, точные адреса уточняются).
 * INFO-03 (D-25/D-27): tel:-ссылка через CONTACT_PHONE_E164, mailto: через CONTACT_EMAIL.
 *
 * Якорь id="contacts" + className="scroll-anchor" → globals.css scroll-margin-top: 96px.
 * Размещается НИЖЕ секции #request (D-21).
 *
 * Фон #F4F6F9 — контрастирует с navy #0F2A47 секции #request выше.
 * Оранжевый (#F26522) зарезервирован для CTA — в этой секции не используется.
 */

const REGIONS = [
  'Западная Сибирь',
  'Казахстан',
  'Якутия',
] as const;

// TODO(D-24): уточнить точные почтовые адреса баз у заказчика — сейчас уровень города.
const BASES = [
  { city: 'Омск', address: 'уточняется' },
  { city: 'Бестях', address: 'уточняется' },
  { city: 'Семипалатинск', address: 'уточняется' },
] as const;

export function GeographyContacts() {
  return (
    <section
      id="contacts"
      className="scroll-anchor"
      aria-label="География и контакты"
      style={{ backgroundColor: '#F4F6F9' }}
    >
      <div
        className="w-full max-w-[1200px] mx-auto px-4 md:px-8"
        style={{ paddingTop: '64px', paddingBottom: '64px' }}
      >
        {/* Заголовок секции */}
        <h2
          style={{
            fontSize: '24px',
            fontWeight: 700,
            lineHeight: '1.25',
            color: '#0F2A47',
            marginBottom: '40px',
          }}
        >
          География и контакты
        </h2>

        {/* Desktop: 2 колонки (география / контакты); mobile: 1 колонка */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">

          {/* ── Блок «География» (INFO-02, D-24) ── */}
          <div>
            <h3
              style={{
                fontSize: '14px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#8899AA',
                marginBottom: '20px',
              }}
            >
              Регионы присутствия
            </h3>

            {/* Регионы */}
            <ul
              style={{
                listStyle: 'none',
                margin: '0 0 32px',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {REGIONS.map((region) => (
                <li
                  key={region}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '16px',
                    lineHeight: '1.5',
                    color: '#1C2B3A',
                    fontWeight: 500,
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#0F2A47',
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  />
                  {region}
                </li>
              ))}
            </ul>

            {/* Базы */}
            <h3
              style={{
                fontSize: '14px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#8899AA',
                marginBottom: '16px',
              }}
            >
              Базы
            </h3>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {BASES.map(({ city, address }) => (
                <li
                  key={city}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}
                >
                  <MapPin
                    size={18}
                    strokeWidth={1.5}
                    color="#0F2A47"
                    style={{ flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <div>
                    <span
                      style={{
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#0F2A47',
                        display: 'block',
                      }}
                    >
                      {city}
                    </span>
                    {/* TODO(D-24): заменить на точный почтовый адрес, когда заказчик предоставит */}
                    <span
                      style={{
                        fontSize: '14px',
                        color: '#8899AA',
                        display: 'block',
                      }}
                    >
                      Адрес уточняется
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Блок «Контакты» (INFO-03, D-25/D-27) ── */}
          <div>
            <h3
              style={{
                fontSize: '14px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#8899AA',
                marginBottom: '20px',
              }}
            >
              Связаться с нами
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              {/* Телефон (D-25) — из lib/leads/constants, единый источник */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Phone
                  size={20}
                  strokeWidth={1.5}
                  color="#0F2A47"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <div>
                  <p
                    style={{
                      fontSize: '13px',
                      color: '#8899AA',
                      margin: '0 0 2px',
                    }}
                  >
                    Телефон
                  </p>
                  <a
                    href={`tel:${CONTACT_PHONE_E164}`}
                    style={{
                      fontSize: '18px',
                      fontWeight: 600,
                      color: '#0F2A47',
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </div>

              {/* Email (D-27) — плейсхолдер, заменить когда заказчик предоставит */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Mail
                  size={20}
                  strokeWidth={1.5}
                  color="#0F2A47"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <div>
                  <p
                    style={{
                      fontSize: '13px',
                      color: '#8899AA',
                      margin: '0 0 2px',
                    }}
                  >
                    {/* TODO(D-27): заменить CONTACT_EMAIL на реальный адрес, когда заказчик предоставит */}
                    Email
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    style={{
                      fontSize: '16px',
                      fontWeight: 500,
                      color: '#0F2A47',
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>

              {/* График работы — справочная информация */}
              <div
                style={{
                  marginTop: '8px',
                  padding: '16px 20px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '6px',
                }}
              >
                <p
                  style={{
                    fontSize: '14px',
                    lineHeight: '1.6',
                    color: '#1C2B3A',
                    margin: 0,
                  }}
                >
                  Перезваниваем в течение рабочего дня.
                  Работаем по Западной Сибири, Казахстану и Якутии.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
