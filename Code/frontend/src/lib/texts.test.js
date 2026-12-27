import { afterEach, expect, it, vi } from 'vitest'
import * as navigation from '../app/navigation.js'
import { academicsDictionary } from '../features/academics/texts.js'
import { activityDictionary } from '../features/activity/texts.js'
import { attendanceDictionary } from '../features/attendance/texts.js'
import { authDictionary } from '../features/auth/texts.js'
import { guardiansDictionary } from '../features/guardians/texts.js'
import { preferencesDictionary } from '../features/preferences/texts.js'
import { reportingDictionary } from '../features/reporting/texts.js'
import { schoolsDictionary } from '../features/schools/texts.js'
import { api } from './http.js'
import { LANGUAGES, setLanguage } from './i18n.js'
import { dictionary } from './texts.js'

afterEach(() => {
  setLanguage('uz')
  vi.unstubAllGlobals()
})

const keys = (value, path = '') =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`))
    : [`${path}:${typeof value}`]
const withoutCodes = (texts) => ({ ...texts, errors: { ...texts.errors, codes: null } })
const codes = LANGUAGES.map(({ code }) => code)

it('kalitlar uchala tilda bir xil', () => {
  for (const code of codes) {
    expect(keys(academicsDictionary[code])).toEqual(keys(academicsDictionary.uz))
    expect(keys(activityDictionary[code])).toEqual(keys(activityDictionary.uz))
    expect(keys(attendanceDictionary[code])).toEqual(keys(attendanceDictionary.uz))
    expect(keys(authDictionary[code])).toEqual(keys(authDictionary.uz))
    expect(keys(guardiansDictionary[code])).toEqual(keys(guardiansDictionary.uz))
    expect(keys(preferencesDictionary[code])).toEqual(keys(preferencesDictionary.uz))
    expect(keys(reportingDictionary[code])).toEqual(keys(reportingDictionary.uz))
    expect(keys(schoolsDictionary[code])).toEqual(keys(schoolsDictionary.uz))
    expect(keys(withoutCodes(dictionary[code]))).toEqual(keys(withoutCodes(dictionary.uz)))
  }
  expect(keys(dictionary.ru.errors.codes)).toEqual(keys(dictionary.en.errors.codes))
})

it('menyuning har bandi uchala tilda nomlangan', () => {
  const labels = Object.values(navigation)
    .filter(Array.isArray)
    .flat()
    .flatMap((entry) => [entry, ...(entry.items ?? [])])
    .map((entry) => entry.label)
    .filter(Boolean)
  expect(labels.length).toBeGreaterThan(30)
  for (const label of labels) expect(Object.keys(label)).toEqual(codes)
})

it('server xatosi tanlangan tilda chiqadi', async () => {
  const respond = (code) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ code, message: 'Serverdan' }), { status: 401 })),
    )
  respond('INVALID_CREDENTIALS')
  await expect(api('/x')).rejects.toMatchObject({ message: 'Serverdan' })
  setLanguage('ru')
  expect(document.documentElement.lang).toBe('ru')
  await expect(api('/x')).rejects.toMatchObject({ message: 'Неверный email или пароль.' })
  respond('TARJIMASIZ')
  await expect(api('/x')).rejects.toMatchObject({ message: 'Serverdan' })
})
