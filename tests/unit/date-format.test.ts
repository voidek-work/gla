import { describe, expect, it } from 'vitest';
import {
  formatBookingDatePill,
  formatConfirmationDateTime,
  formatHeroNearestSlot,
  isPastSlotInTbilisi,
} from '../../src/lib/date-format';

describe('date-format helpers (Asia/Tbilisi)', () => {
  // 2026-12-09T13:45:00Z === 2026-12-09 17:45 in Asia/Tbilisi (UTC+4)
  const eveningNow = new Date('2026-12-09T13:45:00Z');

  it('filters past slots in Tbilisi evening time', () => {
    expect(isPastSlotInTbilisi('2026-12-08', '18:00', eveningNow)).toBe(true);
    expect(isPastSlotInTbilisi('2026-12-09', '10:00', eveningNow)).toBe(true);
    expect(isPastSlotInTbilisi('2026-12-09', '17:55', eveningNow)).toBe(true); // within 15 min lead
    expect(isPastSlotInTbilisi('2026-12-09', '18:30', eveningNow)).toBe(false);
    expect(isPastSlotInTbilisi('2026-12-10', '10:00', eveningNow)).toBe(false);
  });

  it('formats hero nearest slot for today, tomorrow, and later date in ru/ka/en', () => {
    expect(formatHeroNearestSlot('2026-12-09', '18:30', 'ru', eveningNow)).toBe('Ближайшее окно: сегодня в 18:30');
    expect(formatHeroNearestSlot('2026-12-10', '10:00', 'ru', eveningNow)).toBe('Ближайшее окно: завтра в 10:00');
    expect(formatHeroNearestSlot('2026-12-14', '10:00', 'ru', eveningNow)).toBe('Ближайшее окно: 14 декабря в 10:00');

    expect(formatHeroNearestSlot('2026-12-10', '10:00', 'en', eveningNow)).toBe('Next slot: tomorrow at 10:00');
    expect(formatHeroNearestSlot('2026-12-14', '10:00', 'en', eveningNow)).toBe('Next slot: December 14 at 10:00');

    expect(formatHeroNearestSlot('2026-12-09', '18:30', 'ka', eveningNow)).toBe('უახლოესი დრო: დღეს, 18:30');
    expect(formatHeroNearestSlot('2026-12-10', '10:00', 'ka', eveningNow)).toBe('უახლოესი დრო: ხვალ, 10:00');
  });

  it('formats booking date pills cleanly without raw MM-DD', () => {
    const ruToday = formatBookingDatePill('2026-12-09', 'ru', eveningNow);
    const ruTomorrow = formatBookingDatePill('2026-12-10', 'ru', eveningNow);
    const ruFri = formatBookingDatePill('2026-12-11', 'ru', eveningNow);

    expect(ruToday).toContain('Сегодня');
    expect(ruToday).not.toMatch(/^\d{2}-\d{2}$/);
    expect(ruTomorrow).toContain('Завтра');
    expect(ruFri).toMatch(/^Пт, 11 дек/);

    expect(formatBookingDatePill('2026-12-10', 'en', eveningNow)).toBe('Tomorrow, Dec 10');
    expect(formatBookingDatePill('2026-12-10', 'ka', eveningNow)).toContain('ხვალ');
  });

  it('formats booking confirmation date and time in locale format', () => {
    expect(formatConfirmationDateTime('2026-12-10', '10:00', 'ru')).toBe('Чт, 10 декабря · 10:00');
    expect(formatConfirmationDateTime('2026-12-10', '10:00', 'en')).toBe('Thu, December 10 · 10:00');
    expect(formatConfirmationDateTime('2026-12-10', '10:00', 'ka')).toContain('10');
    expect(formatConfirmationDateTime('', '10:00', 'ru')).toBe('');
  });
});
