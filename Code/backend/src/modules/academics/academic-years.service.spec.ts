import { yearAround } from './academic-years.service.js';

describe('yearAround', () => {
  it.each([
    ['2026-09-01', '2026/2027'],
    ['2026-12-27', '2026/2027'],
    ['2027-08-31', '2026/2027'],
    ['2027-09-01', '2027/2028'],
  ])('%s kuni %s o‘quv yiliga tushadi', (day, name) => {
    const year = yearAround(new Date(day));
    expect(year.name).toBe(name);
    expect(year.startsOn <= new Date(day)).toBe(true);
    expect(year.endsOn >= new Date(day)).toBe(true);
  });
});
