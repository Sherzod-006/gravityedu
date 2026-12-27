import { useLocation } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { useChildren, useGuardians } from '../api.js'
import { useGuardiansTexts } from '../texts.js'
import styles from './guardians.module.css'

function Notice({ title, text, action, to }) {
  return (
    <section aria-label={title}>
      <Card>
        <div className={styles.notice}>
          <div className={styles.noticeText}>
            <p className={styles.name}>{title}</p>
            {text && <p className={styles.muted}>{text}</p>}
          </div>
          <Button variant="primary" to={to}>
            {action}
          </Button>
        </div>
      </Card>
    </section>
  )
}

/** O‘quvchiga: javob kutayotgan ota-onalik so‘rovi. Javob berilguncha har sahifada turadi. */
export function IncomingRequestNotice() {
  const t = useGuardiansTexts().notice
  const { pathname } = useLocation()
  const pending = useGuardians().data?.items.filter(({ status }) => status === 'PENDING') ?? []
  if (pending.length === 0 || pathname === '/guardians') return null
  return (
    <Notice
      title={t.incoming}
      text={pending.map(({ fullName }) => fullName).join(', ')}
      action={t.review}
      to="/guardians"
    />
  )
}

/** Bosh sahifada: yangi odamga yordam yo‘li, so‘rov yuborganga uning holati. `isNew` — hech qayerda roli yo‘q. */
export function ParentNotice({ isNew }) {
  const t = useGuardiansTexts().notice
  const { data } = useChildren()
  if (!data) return null
  const has = (status) => data.items.some((item) => item.status === status)
  const waiting = data.items.find(({ child }) => child?.pendingGuardians > 0)
  if (waiting) {
    return (
      <Notice
        title={t.waiting}
        text={waiting.child.fullName}
        action={t.review}
        to={`/children/${waiting.id}`}
      />
    )
  }
  if (has('PENDING')) return <Notice title={t.pending} action={t.view} to="/children" />
  if (has('ACTIVE')) return null
  if (has('REJECTED')) return <Notice title={t.rejected} action={t.view} to="/children" />
  return isNew ? <Notice title={t.inviteTitle} text={t.inviteText} action={t.inviteAction} to="/help" /> : null
}
