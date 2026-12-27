import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

/** `const toast = useToast(); toast({ type: 'success', message: 'Saqlandi.' })` */
export function useToast() {
  const toast = useContext(ToastContext)
  if (!toast) throw new Error('useToast faqat ToastProvider ichida ishlaydi.')
  return toast
}
