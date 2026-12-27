import { useId } from 'react'
import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import styles from './Field.module.css'
import { Icon } from './Icon.jsx'

function Field({ label, hint, error, optional, id, className, children }) {
  const texts = useTexts()
  const autoId = useId()
  const controlId = id ?? autoId
  const hintId = `${controlId}-hint`
  const errorId = `${controlId}-error`

  return (
    <div className={cx(styles.field, className)}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
        {optional && <span className={styles.optional}> {texts.common.optional}</span>}
      </label>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {children({
        id: controlId,
        className: styles.control,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': cx(hint && hintId, error && errorId) || undefined,
      })}
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="error" className={styles.errorIcon} />
          {error}
        </p>
      )}
    </div>
  )
}

// Qolgan proplar (jumladan React Hook Form `register` natijasi) elementga o‘tadi.

/** `suffix` — maydon oxiridagi belgi yoki tugma. */
export function TextField({
  label,
  hint,
  error,
  optional,
  id,
  className,
  type = 'text',
  suffix,
  ...rest
}) {
  return (
    <Field {...{ label, hint, error, optional, id, className }}>
      {(control) => {
        if (suffix === undefined) {
          return <input {...rest} {...control} type={type} />
        }
        return (
          <div className={styles.group}>
            <input {...rest} {...control} type={type} />
            {suffix}
          </div>
        )
      }}
    </Field>
  )
}

export function TextareaField({ label, hint, error, optional, id, className, rows = 4, ...rest }) {
  return (
    <Field {...{ label, hint, error, optional, id, className }}>
      {(control) => <textarea {...rest} {...control} rows={rows} />}
    </Field>
  )
}

/** `options`: `[{ value, label }]`. */
export function SelectField({
  label,
  hint,
  error,
  optional,
  id,
  className,
  options,
  placeholder,
  disabled,
  ...rest
}) {
  const texts = useTexts()
  const empty = options.length === 0
  return (
    <Field {...{ label, hint, error, optional, id, className }}>
      {(control) => (
        <select {...rest} {...control} disabled={disabled || empty}>
          <option value="">{empty ? texts.common.selectEmpty : (placeholder ?? texts.common.selectPlaceholder)}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
