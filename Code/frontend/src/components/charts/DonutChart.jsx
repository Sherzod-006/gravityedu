import { useState } from 'react'
import { cx } from '../../lib/cx.js'
import { formatNumber, formatPercent } from '../../lib/format.js'
import { useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'
import styles from './DonutChart.module.css'

const GAP = 0.6

/** Butunning qismlari, ko‘pi bilan 5 ta. Qiymatlar yonidagi ro‘yxatda doim ko‘rinadi. `parts`: `[{ key, label, value, color }]`. */
export function DonutChart({ parts }) {
  const { common } = useTexts()
  const language = useLanguage()
  const [active, setActive] = useState(null)
  const total = parts.reduce((sum, { value }) => sum + value, 0)
  const shown = parts.filter(({ value }) => value > 0)
  const share = (value) => (value / total) * 100
  const current = parts.find(({ key }) => key === active)
  const hover = (key) => ({ onPointerEnter: () => setActive(key), onPointerLeave: () => setActive(null) })

  return (
    <div className={styles.donut}>
      <div className={styles.ring} aria-hidden="true">
        <svg viewBox="0 0 100 100" focusable="false">
          {shown.map(({ key, value, color }, index) => {
            const start = shown.slice(0, index).reduce((sum, part) => sum + share(part.value), 0)
            const length = shown.length > 1 ? Math.max(share(value) - GAP, 0.4) : 100
            return (
              <circle
                key={key}
                cx="50"
                cy="50"
                r="41"
                pathLength="100"
                strokeDasharray={`${length} ${100 - length}`}
                strokeDashoffset={-start}
                className={cx(active && active !== key && styles.faded)}
                style={{ stroke: color }}
                {...hover(key)}
              />
            )
          })}
        </svg>
        <p className={styles.center}>
          <strong>{formatNumber(current?.value ?? total, language)}</strong>
          <span>{current ? formatPercent(share(current.value) / 100, language) : common.total}</span>
        </p>
      </div>
      <ul className={styles.parts}>
        {parts.map(({ key, label, value, color }) => (
          <li key={key} className={cx(active === key && styles.active)} {...hover(key)}>
            <span className={styles.swatch} style={{ background: color }} />
            <span className={styles.label}>{label}</span>
            <strong>{formatNumber(value, language)}</strong>
            <span className={styles.share}>{formatPercent(share(value) / 100, language)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
