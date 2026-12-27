import { expect, it } from 'vitest'
import { formatDateTime } from './format.js'

it('sana va vaqt uchala tilda oy nomi bilan chiqadi', () => {
  const iso = new Date(2026, 11, 7, 9, 5).toISOString()
  expect(formatDateTime(iso, 'uz')).toBe('2026-yil 7-dekabr, 09:05')
  expect(formatDateTime(iso, 'ru')).toMatch(/7 декабря 2026.*09:05/)
  expect(formatDateTime(iso, 'en')).toMatch(/December 7, 2026.*9:05/)
})
