import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

// Qobiq almashganda (kirish, chiqish, boshqa hudud) ichidagi fokus yo‘qolganini keyingi qobiq biladi.
let focusLost = false

/** Yig‘iladigan menyu holati va sahifa almashganda fokusni mazmunga o‘tkazish. */
export function useShell() {
  const { pathname } = useLocation()
  const [openedAt, setOpenedAt] = useState(null)
  const mainRef = useRef(null)
  const menuButtonRef = useRef(null)
  const previousPath = useRef(pathname)
  // Menyu ochilgan sahifadan chiqilganda o‘zi yopiladi.
  const menuOpen = openedAt === pathname

  useLayoutEffect(() => {
    if (focusLost) {
      focusLost = false
      mainRef.current.focus({ preventScroll: true })
    }
    return () => {
      focusLost = document.activeElement !== document.body
    }
  }, [])

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return {
    mainRef,
    menuButtonRef,
    menuOpen,
    toggleMenu: () => setOpenedAt(menuOpen ? null : pathname),
    closeMenuOnEscape: (event) => {
      if (event.key !== 'Escape' || !menuOpen) return
      setOpenedAt(null)
      menuButtonRef.current?.focus()
    },
  }
}
