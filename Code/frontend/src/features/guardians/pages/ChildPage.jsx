import { useParams } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDate, formatTime } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import {
  useChild,
  useRemoveChildPhoto,
  useRenameChild,
  useSaveChildDetails,
  useSaveChildPhoto,
} from '../api.js'
import { GuardiansPanel } from '../components/GuardiansPanel.jsx'
import { PersonId } from '../components/PersonName.jsx'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

function SectionHeader({ title, actions }) {
  return (
    <div className={styles.sectionHead}>
      <h2>{title}</h2>
      {actions}
    </div>
  )
}

function Days({ days }) {
  const t = useGuardiansTexts().child
  const language = useLanguage()
  return (
    <section className={styles.section}>
      <h2>{t.days}</h2>
      <p className={styles.muted}>{t.daysHint}</p>
      {days.length === 0 ? (
        <p>{t.noDays}</p>
      ) : (
        <ul className={styles.days} aria-label={t.days}>
          {days.map(({ date, arrivedAt, leftAt }) => (
            <li key={date}>
              <span className={styles.name}>{formatDate(date, language)}</span>
              <span className={styles.times}>
                <span>
                  {t.arrived}: {arrivedAt ? formatTime(arrivedAt) : t.unknown}
                </span>
                <span>
                  {t.left}: {leftAt ? formatTime(leftAt) : t.unknown}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Details({ child, PersonDetails }) {
  const t = useGuardiansTexts().child
  const toast = useToast()
  const rename = useRenameChild(child.id)
  const save = useSaveChildDetails(child.id)
  return (
    <section className={styles.section}>
      <h2>{t.details}</h2>
      {!child.editable && (
        <p className={styles.muted}>{child.birthDate ? t.readOnly : t.noBirthDate}</p>
      )}
      <PersonDetails
        person={child}
        editable={child.editable}
        // Hisobi bor farzand sanani o‘zi yozadi: u tahrirlash huquqini belgilaydi.
        locked={child.hasAccount ? ['birthDate'] : []}
        onRename={rename.mutateAsync}
        onSaveDetails={save.mutateAsync}
        onSaved={() => toast({ type: 'success', message: t.saved })}
      />
    </section>
  )
}

function Photo({ child, PhotoEditor }) {
  const save = useSaveChildPhoto(child.id)
  const remove = useRemoveChildPhoto(child.id)
  return child.editable ? (
    <PhotoEditor user={child} save={save} remove={remove} />
  ) : (
    <Avatar size="large" name={child.fullName} src={fileUrl(child.photoUrl)} />
  )
}

/** Farzand sahifasi. `PersonDetails`, `PhotoEditor` va `QrCode` boshqa modullardan, sahifa ularni birlashtiradi. */
export function ChildPage({ PersonDetails, PhotoEditor, QrCode }) {
  const { child: t, relationships } = useGuardiansTexts()
  const { common } = useTexts()
  const { childId } = useParams()
  const { data: child, error, refetch } = useChild(childId)

  // Bog‘lanish uzilgan bo‘lsa eski ma’lumot ekranda qolmasin.
  if (!child || error?.status === 404) {
    return (
      <>
        <PageHeader title={t.back} />
        {error ? (
          <StateView
            type="error"
            title={error.status === 404 || error.status === 400 ? t.retry : error.message}
            action={
              error.status >= 400 && error.status < 500 ? (
                <Button to="/children">{t.back}</Button>
              ) : (
                <Button onClick={() => refetch()}>{common.retry}</Button>
              )
            }
          />
        ) : (
          <StateView type="loading" />
        )}
      </>
    )
  }

  const enrolled = child.schools.length > 0
  return (
    <>
      <PageHeader
        title={child.fullName}
        actions={
          !child.hasAccount && (
            <Button to={`/help/services/handover?child=${child.id}`}>
              <Icon name="key" />
              {t.handOver}
            </Button>
          )
        }
      />
      <div className={styles.grid}>
        <Card>
          <div className={styles.childPass}>
            <Photo child={child} PhotoEditor={PhotoEditor} />
            <div className={styles.personText}>
              <PersonId publicId={child.publicId} />
              <span className={styles.muted}>{relationships[child.relationship]}</span>
              {enrolled ? (
                <span>{child.schools.join(', ')}</span>
              ) : (
                <>
                  <span>{t.noSchool}</span>
                  <span className={styles.muted}>{t.noSchoolHint}</span>
                </>
              )}
              {child.presence && <Presence present={child.presence.present} />}
            </div>
          </div>
          {!child.hasAccount && <p className={styles.muted}>{t.noAccount}</p>}
        </Card>
        {!child.hasAccount && child.presence && (
          <Card>
            <section className={styles.childCard} aria-label={t.card}>
              <QrCode className={styles.qr} value={child.publicId} label={t.qr} />
              <p className={styles.muted}>{t.cardHint}</p>
            </section>
          </Card>
        )}
      </div>
      <Details child={child} PersonDetails={PersonDetails} />
      <Days days={child.days} />
      {!child.hasAccount && (
        <GuardiansPanel childId={child.id} isStudent={enrolled} header={ParentsHeader} />
      )}
    </>
  )
}

function ParentsHeader({ actions }) {
  return <SectionHeader title={useGuardiansTexts().school.title} actions={actions} />
}
