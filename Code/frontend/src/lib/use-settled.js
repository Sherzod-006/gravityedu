import { useEffect, useState } from 'react'

const DELAY_MS = 300

/** Qidiruv uchun: yozish to‘xtagach yangilanadi, har harfga so‘rov ketmaydi. */
export function useSettled(value) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), DELAY_MS)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}
