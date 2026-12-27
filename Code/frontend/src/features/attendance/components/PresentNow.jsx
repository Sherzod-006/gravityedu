import { useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { formatNumber } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { usePresentCounts } from '../api.js'
import { useAttendanceTexts } from '../texts.js'
import styles from './PresentNow.module.css'

// Ranglar statistika diagrammalaridagi guruhlarniki bilan bir xil.
const GROUPS = [
  { key: 'students', color: 'var(--chart-1)' },
  { key: 'teachers', color: 'var(--chart-2)' },
  { key: 'otherStaff', color: 'var(--chart-4)' },
]

/** Administrator va direktor uchun: hozir maktabda nechta odam bor, o‘zi yangilanadi. */
export function PresentNow() {
  const t = useAttendanceTexts()
  const { common } = useTexts()
  const language = useLanguage()
  const { data, error, refetch } = usePresentCounts(useParams().schoolId)

  return (
    <section className={styles.now} aria-labelledby="present-title">
      <h2 id="present-title">
        <span className={styles.light} aria-hidden="true" />
        {t.now}
      </h2>
      {!data && !error && <StateView type="loading" />}
      {!data && error && (
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data && (
        <ul className={styles.groups}>
          {GROUPS.map(({ key, color }) => {
            const { present, total } = data[key]
            return (
              <li key={key}>
                <Card>
                  <p className={styles.name}>{t[key]}</p>
                  <p className={styles.count}>
                    <strong>{formatNumber(present, language)}</strong> / {formatNumber(total, language)}
                  </p>
                  <span className={styles.track} aria-hidden="true">
                    <span style={{ width: `${total ? (present / total) * 100 : 0}%`, background: color }} />
                  </span>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
