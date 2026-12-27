import { useState } from 'react'
import { cx } from '../../lib/cx.js'
import { formatNumber } from '../../lib/format.js'
import { useLanguage } from '../../lib/i18n.js'
import styles from './Plot.module.css'
import { ticks } from './scale.js'

const KEYS = {
  ArrowLeft: (index) => index - 1,
  ArrowRight: (index) => index + 1,
  Home: () => 0,
  End: () => Infinity,
}

/**
 * Chiziqli va ustunli diagrammaning umumiy qismi: o‘qlar, to‘r va qiymat oynachasi.
 * Oynacha sichqoncha, barmoq yoki strelkalar bilan ochiladi.
 *
 * points: `[{ key, label, short }]`, series: `[{ key, label, color, values }]`
 * children: `(top, active) => belgilar`, `top` — o‘qning eng katta qiymati
 */
export function Plot({ label, points, series, sparse = false, children }) {
  const language = useLanguage()
  const [active, setActive] = useState(null)
  const scale = ticks(Math.max(...series.flatMap(({ values }) => values)))
  const top = scale.at(-1)
  const last = points.length - 1
  const center = active !== null && ((active + 0.5) / points.length) * 100

  const follow = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - left) / width) * points.length)
    setActive(Math.min(Math.max(index, 0), last))
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape') setActive(null)
    const move = KEYS[event.key]
    if (!move) return
    event.preventDefault()
    setActive((index) => Math.min(Math.max(move(index ?? last), 0), last))
  }

  return (
    <div
      className={styles.plot}
      role="group"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onFocus={(event) => event.target.matches(':focus-visible') && setActive(last)}
      onBlur={() => setActive(null)}
    >
      <div className={styles.values} aria-hidden="true">
        {scale.map((value) => (
          <span key={value}>{formatNumber(value, language)}</span>
        ))}
      </div>
      <div
        className={styles.area}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setActive(null)}
      >
        <div className={styles.grid} aria-hidden="true">
          {scale.map((value) => (
            <span key={value} />
          ))}
        </div>
        {children(top, active)}
        <div
          role="status"
          className={cx(styles.tooltip, active === null && styles.hidden)}
          style={
            active !== null && active > last / 2
              ? { right: `${100 - center}%`, maxWidth: `calc(${center}% - 12px)` }
              : { left: `${center || 0}%`, maxWidth: `calc(${100 - (center || 0)}% - 12px)` }
          }
        >
          {active !== null && (
            <>
              <p>{points[active].label}</p>
              <ul>
                {series.map(({ key, label: name, color, values }) => (
                  <li key={key}>
                    <span className={styles.swatch} style={{ background: color }} />
                    <span>{name}</span>
                    <strong>{formatNumber(values[active], language)}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className={cx(styles.labels, sparse && styles.sparse)} aria-hidden="true">
        {points.map(({ key, short }) => (
          <span key={key}>{short}</span>
        ))}
      </div>
    </div>
  )
}
