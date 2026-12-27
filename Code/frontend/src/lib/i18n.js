import { useSyncExternalStore } from 'react'

export const LANGUAGES = [
  { code: 'uz', name: 'O‘zbekcha' },
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
]

const STORAGE_KEY = 'gravityedu-language'
const DEFAULT = 'uz'
const listeners = new Set()
const isKnown = (code) => LANGUAGES.some((language) => language.code === code)

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isKnown(saved) ? saved : DEFAULT
  } catch {
    // Brauzer xotiraga ruxsat bermasa standart til ishlaydi.
    return DEFAULT
  }
}

let current = readSaved()
document.documentElement.lang = current

export const getLanguage = () => current

export function setLanguage(code) {
  if (!isKnown(code) || code === current) return
  current = code
  document.documentElement.lang = code
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    // Tanlov shu sahifa yopilguncha amal qiladi.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Joriy til kodi. Til almashsa komponent qayta chiziladi, sahifa holati saqlanadi. */
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage)
