import { Link } from 'react-router'
import { cx } from '../lib/cx.js'
import styles from './Button.module.css'
import { Spinner } from './Spinner.jsx'

/**
 * `to` berilsa havola bo‘ladi. `loading` paytida tugma fokusni saqlaydi,
 * lekin bosish va forma yuborish to‘xtatiladi.
 */
export function Button({
  variant = 'secondary',
  loading = false,
  to,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}) {
  const classes = cx(styles.button, styles[variant], className)

  if (to) {
    return (
      <Link {...rest} to={to} className={classes} onClick={onClick}>
        {children}
      </Link>
    )
  }

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(event) => {
        if (loading) event.preventDefault()
        else onClick?.(event)
      }}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}
