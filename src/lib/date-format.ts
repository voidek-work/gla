import type { Lang } from './types';

const LOCALE_MAP: Record<Lang, string> = {
  ru: 'ru-RU',
  ka: 'ka-GE',
  en: 'en-US',
};

const TBILISI_TZ = 'Asia/Tbilisi';

function getLocale(lang: Lang): string {
  return LOCALE_MAP[lang] || 'ru-RU';
}

function parseYmd(ymd: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { y: year, m: month, d: day };
}

function ymdToUtcMidday(ymd: string): Date | null {
  const parts = parseYmd(ymd);
  if (!parts) return null;
  const dt = new Date(Date.UTC(parts.y, parts.m - 1, parts.d, 12, 0, 0));
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function stripTrailingDot(value: string): string {
  return value.replace(/\.$/, '');
}

function capitalizeFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDayMonthShort(utcDate: Date, lang: Lang): string {
  const raw = new Intl.DateTimeFormat(getLocale(lang), {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(utcDate);
  return lang === 'ru' ? stripTrailingDot(raw) : raw;
}

function formatDayMonthLong(utcDate: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(getLocale(lang), {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(utcDate);
}

function formatWeekdayShort(utcDate: Date, lang: Lang): string {
  const raw = new Intl.DateTimeFormat(getLocale(lang), {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(utcDate);
  const clean = stripTrailingDot(raw);
  return lang === 'ru' ? capitalizeFirst(clean) : clean;
}

export function getTbilisiNowParts(now: Date = new Date()): { ymd: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TBILISI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  let hour = Number(map.hour || '0');
  if (hour === 24) hour = 0;
  const minute = Number(map.minute || '0');

  return {
    ymd: (map.year || '1970') + '-' + (map.month || '01') + '-' + (map.day || '01'),
    minutes: hour * 60 + minute,
  };
}

export function addDaysToYmd(ymd: string, deltaDays: number): string {
  const parts = parseYmd(ymd);
  if (!parts) return ymd;
  const dt = new Date(Date.UTC(parts.y, parts.m - 1, parts.d + deltaDays, 12, 0, 0));
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

export function isPastSlotInTbilisi(
  dateYmd: string,
  timeHm: string,
  now: Date = new Date(),
  minLeadMinutes = 15
): boolean {
  if (!parseYmd(dateYmd)) return true;
  const today = getTbilisiNowParts(now);
  if (dateYmd < today.ymd) return true;
  if (dateYmd > today.ymd) return false;

  const tm = /^(\d{1,2}):(\d{2})$/.exec(String(timeHm || '').trim());
  if (!tm) return true;
  const slotMinutes = Number(tm[1]) * 60 + Number(tm[2]);
  return slotMinutes <= today.minutes + minLeadMinutes;
}

export function formatBookingDatePill(dateYmd: string, lang: Lang, now: Date = new Date()): string {
  const utcDate = ymdToUtcMidday(dateYmd);
  if (!utcDate) return dateYmd;

  const todayYmd = getTbilisiNowParts(now).ymd;
  const tomorrowYmd = addDaysToYmd(todayYmd, 1);
  const dayMonth = formatDayMonthShort(utcDate, lang);

  if (dateYmd === todayYmd) {
    if (lang === 'en') return 'Today, ' + dayMonth;
    if (lang === 'ka') return 'დღეს, ' + dayMonth;
    return 'Сегодня, ' + dayMonth;
  }

  if (dateYmd === tomorrowYmd) {
    if (lang === 'en') return 'Tomorrow, ' + dayMonth;
    if (lang === 'ka') return 'ხვალ, ' + dayMonth;
    return 'Завтра, ' + dayMonth;
  }

  return formatWeekdayShort(utcDate, lang) + ', ' + dayMonth;
}

export function formatConfirmationDateTime(dateYmd: string, timeHm: string, lang: Lang): string {
  if (!dateYmd) return '';
  const utcDate = ymdToUtcMidday(dateYmd);
  if (!utcDate) {
    return timeHm ? dateYmd + ' · ' + timeHm : dateYmd;
  }
  const dateLabel = formatWeekdayShort(utcDate, lang) + ', ' + formatDayMonthLong(utcDate, lang);
  return timeHm ? dateLabel + ' · ' + timeHm : dateLabel;
}

export function formatHeroNearestSlot(
  dateYmd: string,
  timeHm: string,
  lang: Lang,
  now: Date = new Date()
): string {
  const todayYmd = getTbilisiNowParts(now).ymd;
  const tomorrowYmd = addDaysToYmd(todayYmd, 1);

  if (dateYmd === todayYmd) {
    if (lang === 'en') return 'Next slot: today at ' + timeHm;
    if (lang === 'ka') return 'უახლოესი დრო: დღეს, ' + timeHm;
    return 'Ближайшее окно: сегодня в ' + timeHm;
  }

  if (dateYmd === tomorrowYmd) {
    if (lang === 'en') return 'Next slot: tomorrow at ' + timeHm;
    if (lang === 'ka') return 'უახლოესი დრო: ხვალ, ' + timeHm;
    return 'Ближайшее окно: завтра в ' + timeHm;
  }

  const utcDate = ymdToUtcMidday(dateYmd);
  const dayMonth = utcDate ? formatDayMonthLong(utcDate, lang) : dateYmd;
  if (lang === 'en') return 'Next slot: ' + dayMonth + ' at ' + timeHm;
  if (lang === 'ka') return 'უახლოესი დრო: ' + dayMonth + ', ' + timeHm;
  return 'Ближайшее окно: ' + dayMonth + ' в ' + timeHm;
}
