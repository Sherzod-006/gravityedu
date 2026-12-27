import { useParams } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { formatDate } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { useMember } from '../api.js'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { useSchoolsTexts } from '../texts.js'
import styles from './MemberPage.module.css'

/** Odamning maktabdagi profili. `Activity` — uning faoliyati, boshqa moduldan. */
export function MemberPage({ Activity }) {
  const t = useSchoolsTexts().members
  const { common } = useTexts()
  const language = useLanguage()
  const { schoolId, publicId } = useParams()
  const { data, error, refetch } = useMember(schoolId, publicId)

  if (!data) {
    return (
      <>
        <PageHeader title={t.profile} />
        {error ? (
          <StateView
            type="error"
            title={error.status === 404 ? t.notMember : error.message}
            action={!(error.status < 500) && <Button onClick={() => refetch()}>{common.retry}</Button>}
          />
        ) : (
          <StateView type="loading" />
        )}
      </>
    )
  }
  return (
    <>
      <PageHeader title={data.fullName} />
      <div className={styles.profile}>
        <Avatar size="large" name={data.fullName} src={fileUrl(data.photoUrl)} />
        <div className={styles.text}>
          <p className={styles.id}>
            ID {data.publicId.slice(0, 4)} {data.publicId.slice(4)}
          </p>
          {data.presence && <Presence present={data.presence.present} />}
          <ul className={styles.roles}>
            {data.roles.map(({ id, roleCode, name, startsOn }) => (
              <li key={id}>
                <RoleBadges roles={[name ?? roleCode]} />{' '}
                <span className={styles.since}>{t.since(formatDate(startsOn, language))}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {data.canSeeActivity && <Activity />}
    </>
  )
}
