import { shortName } from './guardian-links.service.js';

describe('shortName', () => {
  it('ikkinchi so‘zdan faqat bosh harf qoladi', () => {
    expect(shortName('Aziza Karimova')).toBe('Aziza K.');
    expect(shortName('  Aziza   Karimova Botir qizi ')).toBe('Aziza K.');
    expect(shortName('Aziza')).toBe('Aziza');
  });
});
