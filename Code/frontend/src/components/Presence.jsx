import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import styles from './Presence.module.css'

/** Hozir maktabdami: yashil chiroq miltillaydi, bo‘lmasa sariq chiroq oddiy yonib turadi. Yozuvi doim bor. */
export function Presence({ present }) {
  const { common } = useTexts()
  return (
    <span className={cx(styles.presence, present && styles.on)}>
      <span className={styles.light} aria-hidden="true" />
      <span data-presence-label>{present ? common.present : common.absent}</span>
    </span>
  )
}
