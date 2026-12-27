import { expect, it } from 'vitest'
import { formatDate, formatDateTime } from './format.js'

it('sana va vaqt uchala tilda oy nomi bilan chiqadi', () => {
  const iso = new Date(2026, 11, 7, 9, 5).toISOString()
  expect(formatDateTime(iso, 'uz')).toBe('2026-yil 7-dekabr, 09:05')
  expect(formatDateTime(iso, 'ru')).toMatch(/7 декабря 2026.*09:05/)
  expect(formatDateTime(iso, 'en')).toMatch(/December 7, 2026.*9:05/)
})

it('kalendar kuni vaqt mintaqasidan siljimaydi', () => {
  expect(formatDate('1990-01-01', 'uz')).toBe('1990-yil 1-yanvar')
  expect(formatDate('1990-01-01', 'ru')).toMatch(/1 января 1990/)
  expect(formatDate('1990-01-01', 'en')).toBe('January 1, 1990')
})
