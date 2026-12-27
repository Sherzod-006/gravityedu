import { createPreference } from './preference.js'

export const LANGUAGES = [
  { code: 'uz', name: 'O‘zbekcha' },
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
]

const language = createPreference({
  key: 'gravityedu-language',
  values: LANGUAGES.map(({ code }) => code),
  fallback: 'uz',
  apply: (code) => {
    document.documentElement.lang = code
  },
})

export const getLanguage = language.get
export const setLanguage = language.set

/** Joriy til kodi. Til almashsa komponent qayta chiziladi, sahifa holati saqlanadi. */
export const useLanguage = language.use
