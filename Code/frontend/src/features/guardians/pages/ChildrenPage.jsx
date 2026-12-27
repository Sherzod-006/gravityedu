import { useState } from 'react'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatTime } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { useTexts } from '../../../lib/texts.js'
import { useChildren, useEndChild } from '../api.js'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'
import { PersonId, PersonName } from '../components/PersonName.jsx'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

function Passages({ passages }) {
  const t = useGuardiansTexts().children
  if (passages.length === 0) return <p className={styles.muted}>{t.noPassages}</p>
  return (
    <ul className={styles.passages} aria-label={t.today}>
      {passages.map(({ direction, occurredAt }) => (
        <li key={occurredAt}>
          <Icon name={direction === 'IN' ? 'gate' : 'logout'} className={styles.passageIcon} />
          {direction === 'IN' ? t.in : t.out} <time dateTime={occurredAt}>{formatTime(occurredAt)}</time>
        </li>
      ))}
    </ul>
  )
}

function Child({ link: { id, publicId, relationship, child }, onEnd }) {
  const { children: t, child: childTexts, notice, relationships } = useGuardiansTexts()
  return (
    <Card>
      <div className={styles.cardHead}>
        <PersonName
          fullName={child.fullName}
          publicId={publicId}
          src={fileUrl(child.photoUrl)}
          to={`/children/${id}`}
        >
          <span className={styles.muted}>{child.schools.join(', ')}</span>
        </PersonName>
        <IconButton icon="close" label={`${t.end}: ${child.fullName}`} onClick={onEnd} />
      </div>
      {child.presence && <Presence present={child.presence.present} />}
      <h2 className={styles.subtitle}>{t.today}</h2>
      <Passages passages={child.passages} />
      {!child.hasAccount && <p className={styles.muted}>{childTexts.noAccount}</p>}
      {child.pendingGuardians > 0 && <Status tone="warning">{notice.waiting}</Status>}
      <p className={styles.muted}>
        <Icon name="people" className={styles.passageIcon} /> {relationships[relationship]}
      </p>
      <div>
        <Button to={`/children/${id}`} aria-label={`${childTexts.open}: ${child.fullName}`}>
          {childTexts.open}
        </Button>
      </div>
    </Card>
  )
}

function Request({ link: { publicId, relationship, status }, onEnd }) {
  const { children: t, relationships, statuses } = useGuardiansTexts()
  const pending = status === 'PENDING'
  return (
    <Card>
      <Status tone={pending ? 'info' : 'error'}>{statuses[status]}</Status>
      <p>
        <PersonId publicId={publicId} /> <span className={styles.muted}>{relationships[relationship]}</span>
      </p>
      <p className={styles.muted}>{pending ? t.pendingHint : t.rejectedHint}</p>
      {pending && (
        <div>
          <Button onClick={onEnd}>{t.withdraw}</Button>
        </div>
      )}
    </Card>
  )
}

/** Ota-ona kabineti: bog‘langan farzandlar va yuborilgan so‘rovlar holati. */
export function ChildrenPage() {
  const t = useGuardiansTexts().children
  const { common } = useTexts()
  const toast = useToast()
  const { data, error, refetch } = useChildren()
  const end = useEndChild()
  const [ending, setEnding] = useState(null)
  const add = (
    <Button variant="primary" to="/help/services">
      <Icon name="add" />
      {t.add}
    </Button>
  )

  const confirm = async () => {
    try {
      await end.mutateAsync(ending.id)
      toast({ type: 'success', message: ending.child ? t.ended : t.withdrawn })
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    setEnding(null)
    // Bosilgan tugma yo‘qoldi, fokus sahifa mazmunida qoladi.
    setTimeout(() => document.getElementById('main')?.focus())
  }

  let content = <StateView type="loading" />
  if (data?.items.length) {
    content = (
      <div className={styles.grid}>
        {data.items.map((link) => {
          const View = link.child ? Child : Request
          return <View key={link.id} link={link} onEnd={() => setEnding(link)} />
        })}
      </div>
    )
  } else if (data) {
    content = <StateView type="empty" title={t.empty} description={t.emptyHint} action={add} />
  } else if (error) {
    content = (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>{common.retry}</Button>}
      />
    )
  }

  return (
    <>
      <PageHeader title={t.title} actions={data?.items.length > 0 && add} />
      {content}
      <ConfirmDialog
        title={ending?.child ? t.endTitle : t.withdrawTitle}
        text={ending && (ending.child ? t.endText(ending.child.fullName) : t.withdrawText)}
        action={ending?.child ? t.end : t.withdraw}
        loading={end.isPending}
        onConfirm={confirm}
        onClose={() => setEnding(null)}
      />
    </>
  )
}
