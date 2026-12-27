import { ageOn, today } from './calendar.js';

describe('today', () => {
  it('kunni Toshkent vaqti bo‘yicha almashtiradi', () => {
    expect(today(new Date('2026-12-27T18:59:59Z')).toISOString()).toBe(
      '2026-12-27T00:00:00.000Z',
    );
    expect(today(new Date('2026-12-27T19:00:00Z')).toISOString()).toBe(
      '2026-12-28T00:00:00.000Z',
    );
  });
});

describe('ageOn', () => {
  const day = (value: string) => new Date(`${value}T00:00:00Z`);

  it('yosh aynan tug‘ilgan kunda to‘ladi', () => {
    expect(ageOn(day('2010-12-27'), day('2026-12-26'))).toBe(15);
    expect(ageOn(day('2010-12-27'), day('2026-12-27'))).toBe(16);
    expect(ageOn(day('2011-01-01'), day('2026-12-31'))).toBe(15);
  });

  it('29-fevralda tug‘ilgan oddiy yilda 1-martda to‘ladi', () => {
    expect(ageOn(day('2012-02-29'), day('2027-02-28'))).toBe(14);
    expect(ageOn(day('2012-02-29'), day('2027-03-01'))).toBe(15);
  });
});
