import { useParams } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { Button } from '../../../components/Button.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { formatTime } from '../../../lib/format.js'
import { fileUrl } from '../../../lib/http.js'
import { useTexts } from '../../../lib/texts.js'
import { useMyPresence } from '../api.js'
import { useAttendanceTexts } from '../texts.js'
import { QrCode } from './QrCode.jsx'
import styles from './SchoolCard.module.css'

/** Virtual karta: jismoniy karta berilguncha turniketdan shu bilan o‘tiladi. */
export function SchoolCard({ user }) {
  const t = useAttendanceTexts()
  const { common } = useTexts()
  const { data, error, refetch } = useMyPresence(useParams().schoolId)
  const presence = data?.presence

  return (
    <section className={styles.card} aria-label={t.card}>
      <QrCode className={styles.qr} value={user.publicId} label={t.qr} />
      <div className={styles.info}>
        <div className={styles.person}>
          <Avatar size="large" name={user.fullName} src={fileUrl(user.photoUrl)} />
          <div>
            <h2>{user.fullName}</h2>
            <p className={styles.id}>
              ID {user.publicId.slice(0, 4)} {user.publicId.slice(4)}
            </p>
          </div>
        </div>
        <div role="status" className={styles.presence}>
          {presence && (
            <Presence present={presence.present}>
              {presence.changedAt &&
                (presence.present ? t.cameAt : t.leftAt)(formatTime(presence.changedAt))}
            </Presence>
          )}
        </div>
        {!data && error && (
          <StateView
            type="error"
            title={error.message}
            action={<Button onClick={() => refetch()}>{common.retry}</Button>}
          />
        )}
        <p className={styles.hint}>{t.cardHint}</p>
      </div>
    </section>
  )
}
