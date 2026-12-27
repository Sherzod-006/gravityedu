import { useEffect, useId, useRef } from 'react'
import { texts } from '../lib/texts.js'
import styles from './Dialog.module.css'
import { Icon } from './Icon.jsx'

/**
 * Brauzerning modal `<dialog>` elementi: fokusni ichida ushlaydi, Esc bilan yopiladi
 * va yopilganda fokusni ochgan elementga qaytaradi. Boshlang‘ich fokus: `data-autofocus`.
 */
export function Dialog({ open, title, onClose, actions, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!open) return undefined
    dialog.showModal()
    // Aks holda brauzer birinchi elementni (yopish tugmasini) fokuslaydi.
    dialog.querySelector('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Esc: yopishni React holati boshqaradi, tez qayta ochishda holat adashmaydi.
        if (event.target !== ref.current) return
        event.preventDefault()
        onClose()
      }}
      onClose={(event) => {
        // Brauzer o‘zi yopgan hol uchun. Faqat foydalanuvchi yopgan holat: ichki dialog, o‘zimiz yopgan yoki
        // StrictMode qayta ochgan holat hisobga olinmaydi.
        if (event.target === ref.current && open && !ref.current.open) onClose()
      }}
    >
      <div className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className={styles.close}
          aria-label={texts.common.close}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className={styles.body}>{children}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </dialog>
  )
}
