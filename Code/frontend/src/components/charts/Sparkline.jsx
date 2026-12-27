import styles from './LineChart.module.css'

/** Raqam yonidagi kichik yo‘nalish chizig‘i. Bezak: aniq qiymatlar katta diagrammada. */
export function Sparkline({ values, color, className }) {
  const top = Math.max(...values, 1)
  const step = 100 / (values.length - 1)
  return (
    <span className={className} style={{ position: 'relative' }} aria-hidden="true">
      <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <polyline
          points={values.map((value, index) => `${index * step},${100 - (value / top) * 100}`).join(' ')}
          style={{ stroke: color }}
        />
      </svg>
    </span>
  )
}
