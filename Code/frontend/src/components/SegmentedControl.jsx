import { useId } from 'react'
import { Icon } from './Icon.jsx'
import styles from './SegmentedControl.module.css'

/**
 * Bir nechta variantdan bittasi, tanlov darhol qo‘llanadi.
 * `options`: `[{ value, label, icon?, lang? }]`. `icon` berilsa yozuv o‘rnida belgi ko‘rinadi.
 */
export function SegmentedControl({ label, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option} title={option.icon && option.label} lang={option.lang}>
            <input
              type="radio"
              name={name}
              className={styles.input}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.icon && <Icon name={option.icon} />}
            <span className={option.icon && 'visually-hidden'}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
