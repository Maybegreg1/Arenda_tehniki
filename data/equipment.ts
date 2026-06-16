/**
 * Типизированный источник данных каталога техники.
 * Потребляют: каталог, detail-страницы, калькулятор.
 *
 * Slug-конвенция (D-02): строчный латинский kebab-case — используется в URL
 * (/catalog/{slug}) и query-параметре (?equipment={slug}).
 *
 * Ставки monthlyRateRub (D-06): плейсхолдер-значения, заменяемые из анкеты №2.
 * null → «Цена по запросу».
 *
 * Поля videoUrl / pdfUrl (D-11): заложены в тип, НЕ выводятся в v1.
 */

export type EquipmentType = 'crane' | 'drilling' | 'special';

export type Equipment = {
  slug: string;
  name: string;
  type: EquipmentType;
  /** Короткая характеристика для опции селектора: «{name} — {keySpec}» */
  keySpec: string;
  /** 3–5 пар ключ/значение: в карточке (2–3) и полная таблица на detail-странице */
  specs: Record<string, string>;
  /** Ставка ₽/мес за единицу; null → «Цена по запросу» */
  monthlyRateRub: number | null;
  /** Локальный путь вида /equipment/{slug}.jpg */
  imageSrc: string;
  imageAlt: string;
  /**
   * Подача фото в карточке/детали (Phase 5):
   *   'studio' — рендер на белом фоне → object-contain на светлой плитке, с воздухом;
   *   'scene'  — реальный «полевой» кадр → object-cover + затемнение под тёмную тему.
   * Временно, пока заказчик не предоставит единый набор фото своего парка.
   */
  photoStyle: 'studio' | 'scene';
  description?: string;
  /** Зарезервировано (D-10/D-11) — НЕ выводить в v1 */
  videoUrl?: string;
  /** Зарезервировано (D-10/D-11) — НЕ выводить в v1 */
  pdfUrl?: string;
};

export const EQUIPMENT = [
  {
    slug: 'sany-500',
    name: 'Гусеничный кран SANY 500+',
    type: 'crane',
    keySpec: '500 т',
    specs: {
      'Грузоподъёмность': '500 т',
      'Длина стрелы': 'до 126 м',
      'Тип хода': 'гусеничный',
      'Производитель': 'SANY',
    },
    monthlyRateRub: 3_500_000,
    imageSrc: '/equipment/sany-500.jpg',
    imageAlt: 'Гусеничный кран SANY 500+ аренда',
    photoStyle: 'studio',
    description:
      'Тяжёлый гусеничный кран с максимальной грузоподъёмностью 500 т и стрелой до 126 м. ' +
      'Применяется на объектах нефтегазовой отрасли, мостостроении и промышленном строительстве.',
  },
  {
    slug: 'bauer-bg-24-plus',
    name: 'BAUER BG 24+',
    type: 'drilling',
    keySpec: 'сваи до 2000 мм',
    specs: {
      'Класс': 'тяжёлая роторная',
      'Диаметр свай': 'до 2000 мм',
      'Глубина бурения': 'до 85 м',
      'Производитель': 'BAUER',
    },
    monthlyRateRub: 2_200_000,
    imageSrc: '/equipment/bauer-bg-24-plus.jpg',
    imageAlt: 'Буровая установка BAUER BG 24+ аренда',
    photoStyle: 'scene',
    description:
      'Тяжёлая роторная буровая установка для устройства буронабивных свай диаметром до 2000 мм. ' +
      'Применяется при строительстве высотных зданий, мостов и гидротехнических сооружений.',
  },
  {
    slug: 'sany-280',
    name: 'SANY 280+',
    type: 'drilling',
    keySpec: 'мосты, гидротехника',
    specs: {
      'Назначение': 'свайные фундаменты',
      'Область применения': 'высотки, мосты, гидротехника',
      'Производитель': 'SANY',
    },
    monthlyRateRub: 1_900_000,
    imageSrc: '/equipment/sany-280.jpg',
    imageAlt: 'Буровая установка SANY 280+ аренда',
    photoStyle: 'studio',
    description:
      'Буровая установка SANY 280+ для устройства свайных фундаментов на объектах высотного ' +
      'строительства, мостостроении и гидротехнических сооружениях.',
  },
  {
    slug: 'bauer-bg-24',
    name: 'BAUER BG-24',
    type: 'drilling',
    keySpec: 'средний класс',
    specs: {
      'Класс': 'средний',
      'Назначение': 'свайные фундаменты',
      'Производитель': 'BAUER',
    },
    monthlyRateRub: 1_600_000,
    imageSrc: '/equipment/bauer-bg-24.jpg',
    imageAlt: 'Буровая установка BAUER BG-24 аренда',
    photoStyle: 'scene',
    description:
      'Буровая установка среднего класса для устройства свайных фундаментов. ' +
      'Оптимальный выбор для строительства жилых и коммерческих объектов.',
  },
  {
    slug: 'komatsu-pc-270-7',
    name: 'Экскаватор KOMATSU PC-270-7',
    type: 'special',
    keySpec: 'гусеничный гидравлический',
    specs: {
      'Тип': 'гидравлический гусеничный',
      'Серия': 'Galeo',
      'Ковш': '1,2 м³',
      'Производитель': 'KOMATSU',
    },
    monthlyRateRub: 850_000,
    imageSrc: '/equipment/komatsu-pc-270-7.jpg',
    imageAlt: 'Экскаватор KOMATSU PC-270-7 аренда',
    photoStyle: 'scene',
    description:
      'Гидравлический гусеничный экскаватор серии Galeo. Надёжная японская техника для земляных ' +
      'работ на строительных и промышленных объектах.',
  },
  {
    slug: 'bulldozer-ty-160',
    name: 'Бульдозер TY-160',
    type: 'special',
    keySpec: 'средний класс',
    specs: {
      'Класс': 'средний',
      'Прототип': 'Komatsu D65',
      'Назначение': 'планировка, разработка грунта',
    },
    monthlyRateRub: 650_000,
    imageSrc: '/equipment/bulldozer-ty-160.jpg',
    imageAlt: 'Бульдозер TY-160 аренда',
    photoStyle: 'studio',
    description:
      'Бульдозер среднего класса TY-160 — надёжная копия Komatsu D65. Применяется для ' +
      'планировки территории, разработки грунта и подготовительных работ.',
  },
] as const satisfies Equipment[];

// ---------------------------------------------------------------------------
// Утилита форматирования цены
// ---------------------------------------------------------------------------

const _fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

/**
 * Форматирует сумму в рублях по правилам UI-SPEC §Price Formatting Contract.
 * Разделитель тысяч — неразрывный пробел U+00A0 (встроенное поведение ru-RU).
 * Возвращает только цифры с разделителями: «350 000».
 * Потребители добавляют префиксы «от» и суффиксы «₽/мес», «₽» самостоятельно.
 *
 * @example formatPrice(350000) → "350 000"
 */
export function formatPrice(rub: number): string {
  // Guard against NaN/Infinity/negative so a future edit can't render "NaN ₽" to users.
  if (!Number.isFinite(rub) || rub < 0) return _fmt.format(0);
  return _fmt.format(rub);
}

/**
 * Ссылка на форму заявки (Фаза 3) с предзаполненными параметрами.
 *
 * ВАЖНО (CR-01): query-строка идёт ДО фрагмента (`/?…#request`). Если параметры
 * поставить после `#` (`/#request?…`), они попадают во фрагмент и НЕ читаются
 * через `URLSearchParams(location.search)` — предзаполнение формы молча ломается.
 * URLSearchParams также корректно кодирует значения.
 */
export function buildRequestHref(slug: string, months: number): string {
  const params = new URLSearchParams({ equipment: slug, months: String(months) });
  return `/?${params.toString()}#request`;
}
