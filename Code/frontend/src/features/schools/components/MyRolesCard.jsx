import { Card } from '../../../components/Card.jsx'
import { useMySchools } from '../api.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './MyRolesCard.module.css'
import { RoleBadges } from './RoleBadges.jsx'

/** Profil uchun: qaysi maktabda qaysi rol. Roli yo‘q odamda chiqmaydi. */
export function MyRolesCard() {
  const t = useSchoolsTexts()
  const schools = useMySchools()
  if (schools.length === 0) return null
  return (
    <Card>
      <h2>{t.myRoles}</h2>
      <ul className={styles.list} aria-label={t.myRoles}>
        {schools.map(({ school, roles }) => (
          <li key={school.id}>
            <p className={styles.school}>{school.name}</p>
            <RoleBadges roles={roles} />
          </li>
        ))}
      </ul>
    </Card>
  )
}
