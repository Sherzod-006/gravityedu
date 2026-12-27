import { expect, it } from 'vitest'
import { formatPhone, phoneDigits } from './phone.js'

it.each([
  ['', ''],
  ['9', '9'],
  ['9012', '90 12'],
  ['901234567', '90 123 45 67'],
  ['+998 90 123-45-67', '90 123 45 67'],
  ['998901234567', '90 123 45 67'],
  ['9012345678', '90 123 45 67'],
  ['99 812 34 56', '99 812 34 56'],
])('%s → %s', (input, output) => {
  expect(formatPhone(input)).toBe(output)
})

it('harflarni tashlab yuboradi', () => {
  expect(phoneDigits('90a1b')).toBe('901')
})
