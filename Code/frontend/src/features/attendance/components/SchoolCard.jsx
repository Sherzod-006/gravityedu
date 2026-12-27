import { Avatar } from '../../../components/Avatar.jsx'
import { fileUrl } from '../../../lib/http.js'
import { useAttendanceTexts } from '../texts.js'
import { QrCode } from './QrCode.jsx'
import styles from './SchoolCard.module.css'

/** Virtual karta: jismoniy karta berilguncha turniketdan shu bilan o‘tiladi. */
export function SchoolCard({ user }) {
  const t = useAttendanceTexts()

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
        <p className={styles.hint}>{t.cardHint}</p>
      </div>
    </section>
  )
}
