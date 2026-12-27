import { useRef } from 'react'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDateTime } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { useCloseSessions, useDeviceSessions } from '../api.js'
import { useAuthTexts } from '../texts.js'
import styles from './SessionsCard.module.css'

function Sessions({ items, onClosed }) {
  const t = useAuthTexts()
  const toast = useToast()
  const language = useLanguage()
  const close = useCloseSessions()

  const run = async (id) => {
    try {
      await close.mutateAsync(id)
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    toast({ type: 'success', message: id ? t.sessionClosed : t.othersClosed })
    onClosed()
  }
  // Bir vaqtda bitta so‘rov: `undefined` — hammasini yopish.
  const closing = (id) => close.isPending && close.variables === id

  return (
    <>
      <ul className={styles.sessions}>
        {items.map(({ id, createdAt, current }) => {
          const date = formatDateTime(createdAt, language)
          return (
            <li key={id} className={styles.session}>
              <Icon name="device" className={styles.icon} />
              <div className={styles.text}>
                <p>{t.signedIn(date)}</p>
                {current && <Status tone="success">{t.thisDevice}</Status>}
              </div>
              {!current && (
                <IconButton
                  icon="close"
                  label={t.closeSession(date)}
                  loading={closing(id)}
                  disabled={close.isPending && !closing(id)}
                  onClick={() => run(id)}
                />
              )}
            </li>
          )
        })}
      </ul>
      {items.some(({ current }) => !current) && (
        <div>
          <Button
            loading={closing(undefined)}
            disabled={close.isPending && !closing(undefined)}
            onClick={() => run()}
          >
            <Icon name="logout" />
            {t.closeOthers}
          </Button>
        </div>
      )}
    </>
  )
}

/** Hisob ochiq turgan joylar. Joriy seans bu yerda yopilmaydi, uning uchun "Hisobdan chiqish" bor. */
export function SessionsCard() {
  const t = useAuthTexts()
  const { common } = useTexts()
  const { data, isPending, error, refetch } = useDeviceSessions()
  const headingRef = useRef(null)

  return (
    <Card>
      <h2 ref={headingRef} tabIndex={-1} className={styles.heading}>
        {t.sessions}
      </h2>
      {isPending && <StateView type="loading" />}
      {!isPending && !data && (
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data && (
        <>
          <p className={styles.hint}>{t.sessionsHint}</p>
          {/* Bosilgan tugma ro‘yxatdan ketadi, fokus sarlavhaga o‘tadi. */}
          <Sessions items={data.items} onClosed={() => headingRef.current?.focus()} />
        </>
      )}
    </Card>
  )
}
