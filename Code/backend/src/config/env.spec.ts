import { validateEnv } from './env.js';

const DATABASE_URL = 'postgresql://u:p@localhost:5432/db';

describe('validateEnv', () => {
  it('standart port 3000', () => {
    expect(validateEnv({ DATABASE_URL })).toEqual({ PORT: 3000, DATABASE_URL });
  });

  it('noto‘g‘ri sozlama bilan ishga tushmaydi', () => {
    expect(() => validateEnv({})).toThrow('DATABASE_URL');
    expect(() => validateEnv({ DATABASE_URL, PORT: 'abc' })).toThrow('PORT');
  });
});
