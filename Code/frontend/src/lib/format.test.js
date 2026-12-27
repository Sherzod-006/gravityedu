import { expect, it } from 'vitest'
import { ticks } from '../components/charts/scale.js'
import { formatDate, formatDateTime, formatDuration, formatMonth, formatNumber } from './format.js'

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

it('oy va muddat uch tilda', () => {
  expect(formatMonth('2026-07', 'uz')).toBe('2026-yil iyul')
  expect(formatMonth('2026-07', 'uz', { short: true })).toBe('iyl')
  expect(formatMonth('2026-07', 'en')).toBe('July 2026')
  expect([0, 30, 31, 364, 365, 900].map((days) => formatDuration(days, 'uz'))).toEqual([
    '0 kun', '30 kun', '1 oy', '11 oy', '1 yil', '2 yil',
  ])
  expect(formatDuration(900, 'ru')).toBe('2 года')
  expect(formatDuration(1, 'en')).toBe('1 day')
  expect(formatNumber('7.5', 'uz')).toBe('7,5')
})

it('son o‘qi 0 dan boshlanadi va eng katta qiymatni sig‘diradi', () => {
  expect(ticks(0)).toEqual([0, 1])
  expect(ticks(3)).toEqual([0, 1, 2, 3])
  expect(ticks(128)).toEqual([0, 50, 100, 150])
  for (const max of [1, 7, 19, 42, 99, 1250]) {
    expect(ticks(max).at(-1)).toBeGreaterThanOrEqual(max)
    expect(ticks(max).length).toBeLessThanOrEqual(5)
  }
})
