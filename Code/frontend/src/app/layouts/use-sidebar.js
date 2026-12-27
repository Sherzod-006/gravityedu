import { useState } from 'react'

const STORAGE_KEY = 'gravityedu-sidebar'

function readCollapsed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'collapsed'
  } catch {
    return false
  }
}

/** Keng ekranda yon menyu belgilargacha yig‘iladi. Tanlov brauzerda saqlanadi. */
export function useSidebar() {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const toggle = () => {
    setCollapsed(!collapsed)
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? 'open' : 'collapsed')
    } catch {
      // Tanlov shu sahifa yopilguncha amal qiladi.
    }
  }
  return [collapsed, toggle]
}
