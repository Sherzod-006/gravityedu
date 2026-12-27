import { expect, it } from 'vitest'
import { qrMatrix } from './qr.js'

// O‘qilishini Playwright testi brauzerning o‘z QR o‘qigichi bilan tekshiradi.
it('QR to‘liq to‘ladi va har kodda boshqacha', () => {
  const matrix = qrMatrix('48271935')
  expect(matrix).toHaveLength(21)
  expect(matrix.flat().every((cell) => typeof cell === 'boolean')).toBe(true)
  expect(qrMatrix('48271936')).not.toEqual(matrix)
  expect(() => qrMatrix('123')).toThrow()
})
