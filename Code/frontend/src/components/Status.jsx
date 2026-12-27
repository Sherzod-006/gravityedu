import { cx } from '../lib/cx.js'
import { Icon } from './Icon.jsx'
import styles from './Status.module.css'

/** Holat belgisi: rang, ikonka va matn birga. */
export function Status({ tone = 'info', children }) {
  return (
    <span className={styles.status}>
      <Icon name={tone} className={cx(styles.icon, styles[tone])} />
      {children}
    </span>
  )
}
