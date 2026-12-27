import { useMySchools } from '../api.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './MyRoles.module.css'
import { RoleBadges } from './RoleBadges.jsx'

/** Guvohnoma uchun: qaysi maktabda qaysi rol. Roli yo‘q odamda chiqmaydi. */
export function MyRoles() {
  const t = useSchoolsTexts()
  const schools = useMySchools()
  if (schools.length === 0) return null
  return (
    <ul className={styles.list} aria-label={t.myRoles}>
      {schools.map(({ school, roles }) => (
        <li key={school.id}>
          <RoleBadges roles={roles} />
          <p className={styles.school}>{school.name}</p>
        </li>
      ))}
    </ul>
  )
}
