import { useState } from 'react'
import { cx } from '../lib/cx.js'
import styles from './Avatar.module.css'

const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toLocaleUpperCase()

/** Shaxs rasmi. Rasm yo‘q yoki ochilmasa bosh harflar. Ism doim yonidagi matnda beriladi. */
export function Avatar({ name, src, size = 'small' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  return (
    <span className={cx(styles.avatar, styles[size])} aria-hidden="true">
      {src && src !== failedSrc ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} />
      ) : (
        initials(name)
      )}
    </span>
  )
}
