import { Link } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useTexts } from '../../../lib/texts.js'
import { useMySchools } from '../api.js'
import { roleNames, useSchoolsTexts } from '../texts.js'
import styles from './MySchools.module.css'

/** Kirgan shaxsning maktab kabinetlari. */
export function MySchools() {
  const t = useSchoolsTexts()
  const { common } = useTexts()
  const { data, isPending, error, refetch } = useMySchools()

  if (isPending) return <StateView type="loading" />
  if (!data) {
    return (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>{common.retry}</Button>}
      />
    )
  }
  if (data.items.length === 0) {
    return <StateView type="empty" title={t.none} description={t.noneHint} />
  }
  return (
    <ul className={styles.schools}>
      {data.items.map(({ school, roles }) => (
        <li key={school.id} className={styles.school}>
          <span className={styles.icon}>
            <Icon name="school" />
          </span>
          <div>
            <h3>
              <Link to={`/school/${school.id}`}>{school.name}</Link>
            </h3>
            <p className={styles.roles}>{roleNames(t, roles)}</p>
          </div>
          <Icon name="forward" className={styles.arrow} />
        </li>
      ))}
    </ul>
  )
}
