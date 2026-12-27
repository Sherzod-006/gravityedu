import { useEffect, useRef } from 'react'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { cx } from '../../../lib/cx.js'
import { useAuthTexts } from '../texts.js'
import styles from './SettingRow.module.css'

/**
 * Bosilganda shu joyda formaga aylanadigan qator. `children` — forma.
 * `readOnly` — tahrirlab bo‘lmaydi. `active` — hozir tahrirlanayotgan qator nomi: forma yopilib, boshqasi ochilmasa fokus tugmaga qaytadi.
 */
export function SettingRow({ name, active, icon, label, value, readOnly, onEdit, children }) {
  const t = useAuthTexts()
  const triggerRef = useRef(null)
  const wasEditing = useRef(false)
  const editing = active === name

  useEffect(() => {
    if (wasEditing.current && active === null) triggerRef.current?.focus()
    wasEditing.current = editing
  }, [active, editing])

  if (editing) return <li className={styles.editing}>{children}</li>
  return (
    <li className={styles.row}>
      <Icon name={icon} className={styles.icon} />
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        <p className={cx(styles.value, !value && styles.missing)}>{value || t.missing}</p>
      </div>
      {!readOnly && (
        <IconButton
          ref={triggerRef}
          icon={value ? 'edit' : 'add'}
          label={value ? t.edit(label) : t.add(label)}
          className={styles.trigger}
          onClick={() => onEdit(name)}
        />
      )}
    </li>
  )
}
