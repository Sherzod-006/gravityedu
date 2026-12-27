import { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import { Icon } from './Icon.jsx'
import { ToastContext } from './toast-context.js'
import styles from './Toast.module.css'

const AUTO_CLOSE_MS = 6000
// Diqqat va xato foydalanuvchi yopguncha turadi.
const AUTO_CLOSE_TYPES = ['success', 'info']

function Toast({ type, message, onClose }) {
  const texts = useTexts()
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || !AUTO_CLOSE_TYPES.includes(type)) return undefined
    const timer = setTimeout(onClose, AUTO_CLOSE_MS)
    return () => clearTimeout(timer)
  }, [paused, type, onClose])

  return (
    <li
      className={cx(styles.toast, styles[type])}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon name={type} className={styles.icon} />
      <p>
        <strong>{texts.toast[type]}.</strong> {message}
      </p>
      <button
        type="button"
        className={styles.close}
        aria-label={texts.common.close}
        onClick={onClose}
      >
        <Icon name="close" />
      </button>
    </li>
  )
}

export function ToastProvider({ children }) {
  const texts = useTexts()
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const toast = useCallback(({ type = 'info', message }) => {
    nextId.current += 1
    const id = nextId.current
    const close = () => setToasts((current) => current.filter((item) => item.id !== id))
    setToasts((current) => [...current, { id, type, message, close }])
  }, [])

  return (
    <ToastContext value={toast}>
      {children}
      <section aria-label={texts.toast.region} aria-live="polite" className={styles.region}>
        <ul className={styles.list}>
          {toasts.map(({ id, type, message, close }) => (
            <Toast key={id} type={type} message={message} onClose={close} />
          ))}
        </ul>
      </section>
    </ToastContext>
  )
}
