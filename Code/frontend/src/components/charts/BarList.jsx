import { formatNumber } from '../../lib/format.js'
import { useLanguage } from '../../lib/i18n.js'
import styles from './BarList.module.css'

/** Reyting: kattadan kichikka yotiq ustunlar. Nom va qiymat matnda turadi. `items`: `[{ key, label, value }]`. */
export function BarList({ items, color }) {
  const language = useLanguage()
  const max = Math.max(...items.map(({ value }) => value), 1)
  return (
    <ol className={styles.list}>
      {items.map(({ key, label, value }) => (
        <li key={key}>
          <p>
            <span>{label}</span>
            <strong>{formatNumber(value, language)}</strong>
          </p>
          <span className={styles.bar} style={{ width: `${(value / max) * 100}%`, background: color }} />
        </li>
      ))}
    </ol>
  )
}
