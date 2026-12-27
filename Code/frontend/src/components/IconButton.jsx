import { cx } from '../lib/cx.js'
import { Icon } from './Icon.jsx'
import styles from './IconButton.module.css'
import { Spinner } from './Spinner.jsx'

/** Yozuvsiz tugma. `label` majburiy: ekran o‘quvchi va sichqoncha ustiga borganda chiqadigan nom. */
export function IconButton({
  icon,
  label,
  variant = 'quiet',
  loading = false,
  className,
  onClick,
  ...rest
}) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(styles.button, styles[variant], className)}
      aria-label={label}
      title={label}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(event) => {
        if (!loading) onClick?.(event)
      }}
    >
      {loading ? <Spinner /> : <Icon name={icon} />}
    </button>
  )
}
