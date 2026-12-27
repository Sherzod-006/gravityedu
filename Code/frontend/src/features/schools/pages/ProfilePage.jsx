import { Link } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useTexts } from '../../../lib/texts.js'
import { useMySchools } from '../api.js'
import { roleNames, useSchoolsTexts } from '../texts.js'
import styles from './ProfilePage.module.css'

function Schools() {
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
        <li key={school.id}>
          <Card>
            <h3>
              <Link to={`/school/${school.id}`}>{school.name}</Link>
            </h3>
            <p>{roleNames(t, roles)}</p>
          </Card>
        </li>
      ))}
    </ul>
  )
}

export function ProfilePage() {
  const t = useSchoolsTexts()
  const { shell } = useTexts()
  return (
    <>
      <PageHeader title={shell.profile} />
      <h2>{t.mine}</h2>
      <Schools />
    </>
  )
}
