import { outranks } from './roles.js';

describe('outranks', () => {
  it('yuqoridagi pastdagini ko‘radi, pastdagi yuqoridagini ko‘rmaydi', () => {
    expect(outranks(['TEACHER'], ['STUDENT'])).toBe(true);
    expect(outranks(['ACCOUNTANT'], ['STUDENT'])).toBe(true);
    expect(outranks(['DIRECTOR'], ['TEACHER'])).toBe(true);
    expect(outranks(['SCHOOL_ADMIN'], ['DIRECTOR'])).toBe(true);
    expect(outranks(['TEACHER'], ['DIRECTOR'])).toBe(false);
    expect(outranks(['DIRECTOR'], ['SCHOOL_ADMIN'])).toBe(false);
  });

  it('teng darajadagilar bir-birinikini ko‘rmaydi', () => {
    expect(outranks(['TEACHER'], ['TEACHER'])).toBe(false);
    expect(outranks(['STUDENT'], ['STUDENT'])).toBe(false);
    expect(outranks(['PARENT'], ['STUDENT'])).toBe(false);
  });

  it('eng yuqori rol hisobga olinadi', () => {
    expect(outranks(['PARENT', 'TEACHER'], ['STUDENT'])).toBe(true);
    expect(outranks(['TEACHER'], ['STUDENT', 'TEACHER'])).toBe(false);
  });
});
