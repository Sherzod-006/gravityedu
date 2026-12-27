import { Link, useLocation } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { useMySchools } from '../../features/schools/api.js'
import { useSchoolsTexts } from '../../features/schools/texts.js'
import styles from './Shell.module.css'

/** Menyudagi kabinetlar. Yuklanish, bo‘sh va xato holatlarini profil sahifasi ko‘rsatadi. */
export function WorkspacesNav() {
  const t = useSchoolsTexts()
  const { pathname } = useLocation()
  const schools = useMySchools().data?.items ?? []
  if (schools.length === 0) return null

  return (
    <div className={styles.navGroup}>
      <p className={styles.navGroupLabel}>{t.mine}</p>
      <ul aria-label={t.mine}>
        {schools.map(({ school }) => {
          const to = `/school/${school.id}`
          const current = pathname === to || pathname.startsWith(`${to}/`)
          return (
            <li key={school.id}>
              <Link
                to={to}
                className={styles.navLink}
                title={school.name}
                aria-current={current || undefined}
              >
                <Icon name="school" className={styles.navIcon} />
                <span className={styles.navText}>{school.name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
