import { today } from './calendar.js';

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
