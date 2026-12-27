import { useSyncExternalStore } from 'react'

/** Brauzerda saqlanadigan tanlov. `apply` sahifaga qo‘llaydi: yuklanishda va har almashganda. */
export function createPreference({ key, values, fallback, apply }) {
  const listeners = new Set()

  const readSaved = () => {
    try {
      const saved = localStorage.getItem(key)
      return values.includes(saved) ? saved : fallback
    } catch {
      // Brauzer xotiraga ruxsat bermasa standart qiymat ishlaydi.
      return fallback
    }
  }

  const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  let current = readSaved()
  apply(current)
  const get = () => current

  return {
    get,
    set(value) {
      if (!values.includes(value) || value === current) return
      current = value
      apply(value)
      try {
        localStorage.setItem(key, value)
      } catch {
        // Tanlov shu sahifa yopilguncha amal qiladi.
      }
      listeners.forEach((listener) => listener())
    },
    use: () => useSyncExternalStore(subscribe, get),
  }
}
