import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import styles from './Presence.module.css'

/** Hozir maktabdami: yonib turgan yoki o‘chiq chiroq va yozuv. */
export function Presence({ present, children }) {
  const { common } = useTexts()
  return (
    <span className={cx(styles.presence, present && styles.on)}>
      <span className={styles.light} aria-hidden="true" />
      <span data-presence-label>
        {present ? common.present : common.absent}
        {children}
      </span>
    </span>
  )
}
