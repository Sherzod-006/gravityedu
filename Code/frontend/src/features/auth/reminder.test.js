import { expect, it } from 'vitest'
import { profilePercent } from './reminder.js'

it('to‘ldirilgan ulushni hisoblaydi', () => {
  const user = { fullName: 'A', email: 'a@example.com', photoUrl: null, birthDate: null, phone: null, region: null, district: null, address: null }
  expect(profilePercent(user)).toBe(25)
  const full = { ...user, photoUrl: '/p', birthDate: '1990-01-01', phone: '+998901234567', region: 'NAVOI', district: 'B' }
  expect(profilePercent(full)).toBe(88)
  expect(profilePercent({ ...full, address: 'C' })).toBe(100)
})
