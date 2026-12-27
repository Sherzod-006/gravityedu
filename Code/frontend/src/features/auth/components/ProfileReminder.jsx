import { useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useSession } from '../api.js'
import { profilePercent } from '../completeness.js'
import { dismissReminder, isReminderDismissed } from '../reminder.js'
import { useAuthTexts } from '../texts.js'
import { ProfileProgress } from './ProfileProgress.jsx'
import styles from './ProfileReminder.module.css'

function Reminder({ user }) {
  const t = useAuthTexts()
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState(isReminderDismissed)
  // Profil sahifasining o‘zida holat guvohnomada ko‘rinadi.
  if (dismissed || pathname === '/me' || profilePercent(user) === 100) return null
  return (
    <section aria-label={t.reminder}>
      <Card>
        <div className={styles.reminder}>
          <div className={styles.text}>
            <p className={styles.title}>{t.reminder}</p>
            <ProfileProgress user={user} />
          </div>
          <Button variant="primary" to="/me" state={{ fillProfile: true }}>
            {t.fill}
          </Button>
          <IconButton
            icon="close"
            label={t.dismiss}
            onClick={() => {
              dismissReminder()
              setDismissed(true)
              // Tugma yo‘qoladi, fokus sahifa mazmunida qoladi.
              document.getElementById('main')?.focus()
            }}
          />
        </div>
      </Card>
    </section>
  )
}

/** Kirgandan keyin to‘lmagan profilni eslatadi. Yopsa bo‘ladi, ishlashga to‘sqinlik qilmaydi. */
export function ProfileReminder() {
  const user = useSession().data?.user
  return user ? <Reminder key={user.personId} user={user} /> : null
}
