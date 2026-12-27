import { hashPassword, verifyPassword } from './password.js';

describe('parol xeshi', () => {
  it('to‘g‘ri parolni qabul qiladi, noto‘g‘risini rad etadi', async () => {
    const hash = await hashPassword('sinov-parol');
    expect(hash).not.toContain('sinov-parol');
    expect(await verifyPassword('sinov-parol', hash)).toBe(true);
    expect(await verifyPassword('Sinov-parol', hash)).toBe(false);
  });

  it('bir xil parol har safar boshqa xesh beradi', async () => {
    expect(await hashPassword('bir-xil')).not.toBe(
      await hashPassword('bir-xil'),
    );
  });
});
