import { useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { cx } from '../../../lib/cx.js'
import { formatDateTime } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { useActivity } from '../api.js'
import { useActivityTexts } from '../texts.js'
import styles from './ActivityList.module.css'

const ICONS = {
  SIGNED_UP: 'user',
  SIGNED_IN: 'key',
  SIGNED_OUT: 'logout',
  NAME_CHANGED: 'edit',
  DETAILS_CHANGED: 'edit',
  PHOTO_CHANGED: 'camera',
  PHOTO_REMOVED: 'remove',
  EMAIL_CHANGED: 'mail',
  PASSWORD_CHANGED: 'shield',
  SESSIONS_CLOSED: 'device',
  ROLE_ASSIGNED: 'invite',
  ROLE_ENDED: 'close',
  GUARDIAN_REQUESTED: 'people',
  GUARDIAN_ACCEPTED: 'success',
  GUARDIAN_REJECTED: 'close',
  GUARDIAN_ADDED: 'people',
  GUARDIAN_ENDED: 'close',
  CHILD_CREATED: 'students',
  CHILD_CHANGED: 'edit',
  CHILD_ACCOUNT_OPENED: 'key',
  CLASS_CREATED: 'school',
  CLASS_CHANGED: 'edit',
  CLASS_DELETED: 'remove',
  STUDENT_ENROLLED: 'students',
  STUDENT_WITHDRAWN: 'close',
  ROLE_CREATED: 'shield',
  ROLE_CHANGED: 'edit',
  ROLE_DELETED: 'remove',
}

/** Amal paytida qayerda edi. Turniketdan aniqlanadi, kartasi yo‘q odamda noma’lum. */
function Place({ atSchool }) {
  const t = useActivityTexts()
  if (atSchool === null) return <span className={styles.place}>{t.unknown}</span>
  return (
    <span className={cx(styles.place, atSchool && styles.atSchool)}>
      <Icon name={atSchool ? 'school' : 'home'} />
      {atSchool ? t.atSchool : t.outside}
    </span>
  )
}

function ActivityList({ base }) {
  const t = useActivityTexts()
  const { common, roles } = useTexts()
  const language = useLanguage()
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useActivity(base)

  if (!data && error) {
    return (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>{common.retry}</Button>}
      />
    )
  }
  if (!data) return <StateView type="loading" />
  const items = data.pages.flatMap((page) => page.items)
  if (items.length === 0) return <StateView type="empty" title={t.empty} description={t.emptyHint} />

  return (
    <>
      <ul className={styles.list} aria-label={t.title}>
        {items.map(({ id, action, details, subjectName, occurredAt, atSchool }) => {
          const extra = [subjectName, ...details.map((item) => t.fields[item] ?? roles[item] ?? item)].filter(Boolean)
          return (
            <li key={id}>
              <Icon name={ICONS[action] ?? 'info'} className={styles.icon} />
              <div className={styles.text}>
                <p>
                  {t.actions[action] ?? action}
                  {extra.length > 0 && t.list(extra)}
                </p>
                <p className={styles.time}>{formatDateTime(occurredAt, language)}</p>
              </div>
              <Place atSchool={atSchool} />
            </li>
          )
        })}
      </ul>
      {hasNextPage && (
        <div>
          <Button loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
            {t.more}
          </Button>
        </div>
      )}
    </>
  )
}

/** Profildagi bo‘lim: odam o‘zi haqida nima saqlanishini va kim ko‘rishini biladi. */
export function MyActivity() {
  const t = useActivityTexts()
  return (
    <>
      <p className={styles.hint}>{t.ownHint}</p>
      <ActivityList base="/me" />
    </>
  )
}

/** Rahbar uchun, a’zoning profilida. Ochiqligini server aytadi (`canSeeActivity`). */
export function MemberActivity() {
  const t = useActivityTexts()
  const { schoolId, publicId } = useParams()
  return (
    <section className={styles.section}>
      <h2>{t.title}</h2>
      <ActivityList base={`/schools/${encodeURIComponent(schoolId)}/members/${encodeURIComponent(publicId)}`} />
    </section>
  )
}
