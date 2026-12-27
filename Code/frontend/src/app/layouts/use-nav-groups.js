import { useState } from 'react'

const STORAGE_KEY = 'gravityedu-nav-closed'

function readClosed() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Yon menyuda yopilgan guruhlar. Tanlov brauzerda saqlanadi, standartda hammasi ochiq. */
export function useNavGroups() {
  const [closed, setClosed] = useState(readClosed)
  const toggle = (id) => {
    const next = closed.includes(id) ? closed.filter((item) => item !== id) : [...closed, id]
    setClosed(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Tanlov shu sahifa yopilguncha amal qiladi.
    }
  }
  return [closed, toggle]
}
