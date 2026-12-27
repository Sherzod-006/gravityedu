import styles from './LineChart.module.css'
import { Plot } from './Plot.jsx'

/** Vaqt bo‘yicha o‘zgarish. Proplar `Plot` dagidek. */
export function LineChart(props) {
  const { points, series } = props
  const x = (index) => ((index + 0.5) / points.length) * 100
  return (
    <Plot {...props} sparse>
      {(top, active) => {
        const y = (value) => 100 - (value / top) * 100
        const marked = active ?? points.length - 1
        return (
          <div aria-hidden="true">
            {active !== null && <span className={styles.cursor} style={{ left: `${x(active)}%` }} />}
            <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
              {series.map(({ key, color, values }) => (
                <polyline
                  key={key}
                  points={values.map((value, index) => `${x(index)},${y(value)}`).join(' ')}
                  style={{ stroke: color }}
                />
              ))}
            </svg>
            {series.map(({ key, color, values }) => (
              <span
                key={key}
                className={styles.dot}
                style={{ left: `${x(marked)}%`, top: `${y(values[marked])}%`, background: color }}
              />
            ))}
          </div>
        )
      }}
    </Plot>
  )
}
