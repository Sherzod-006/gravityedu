import { useEffect, useRef, useState } from 'react'

/** Shu yerda ochiladigan forma: yopilganda fokus uni ochgan tugmaga qaytadi. */
export function useInlineEdit(initial = false) {
  const [editing, setEditing] = useState(initial)
  const triggerRef = useRef(null)
  const returnFocus = useRef(false)

  useEffect(() => {
    if (editing || !returnFocus.current) return
    returnFocus.current = false
    triggerRef.current.focus()
  }, [editing])

  return {
    editing,
    triggerRef,
    start: () => setEditing(true),
    finish: () => {
      returnFocus.current = true
      setEditing(false)
    },
  }
}
