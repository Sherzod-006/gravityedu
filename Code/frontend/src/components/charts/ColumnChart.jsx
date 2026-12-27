import { cx } from '../../lib/cx.js'
import { formatNumber } from '../../lib/format.js'
import { useLanguage } from '../../lib/i18n.js'
import styles from './ColumnChart.module.css'
import { Plot } from './Plot.jsx'

/** Guruhlarni solishtirish. `showValues` — ustun ustida qiymat (bitta qatorli, ustunlari kam diagramma uchun). */
export function ColumnChart({ showValues = false, ...props }) {
  const language = useLanguage()
  const { points, series } = props
  return (
    <Plot {...props} sparse={points.length > 8}>
      {(top, active) => (
        <div className={styles.groups} aria-hidden="true">
          {points.map(({ key }, index) => (
            <div key={key} className={cx(styles.group, index === active && styles.active)}>
              {series.map(({ key: name, color, values }) => (
                <span
                  key={name}
                  className={styles.column}
                  style={{ height: `${(values[index] / top) * 100}%`, background: color }}
                >
                  {showValues && <span className={styles.value}>{formatNumber(values[index], language)}</span>}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </Plot>
  )
}
