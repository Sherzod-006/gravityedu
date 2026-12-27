import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import { Icon } from './Icon.jsx'
import { Spinner } from './Spinner.jsx'
import styles from './StateView.module.css'

const ROLES = { loading: 'status', success: 'status', error: 'alert' }

/** Ekran holati: `loading`, `empty`, `error`, `success`. `action` keyingi amalni beradi. */
export function StateView({ type, title, description, action }) {
  const texts = useTexts()
  return (
    <div className={styles.state}>
      <div role={ROLES[type]} className={styles.message}>
        <span className={cx(styles.icon, styles[type])}>
          {type === 'loading' ? <Spinner /> : <Icon name={type} />}
        </span>
        <p className={styles.title}>{title ?? (type === 'loading' ? texts.common.loading : null)}</p>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action}
    </div>
  )
}
