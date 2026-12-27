import { Link } from 'react-router'
import { Icon } from '../../../components/Icon.jsx'
import { useMySchools } from '../api.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './MySchools.module.css'
import { RoleBadges } from './RoleBadges.jsx'

/** Kirgan shaxsning maktab kabinetlari. Roli yo‘q odamda chiqmaydi. */
export function MySchools() {
  const t = useSchoolsTexts()
  const schools = useMySchools()
  if (schools.length === 0) return null
  return (
    <>
      <h2>{t.mine}</h2>
      <ul className={styles.schools}>
        {schools.map(({ school, roles }) => (
          <li key={school.id} className={styles.school}>
            <span className={styles.icon}>
              <Icon name="school" />
            </span>
            <div>
              <h3>
                <Link to={`/school/${school.id}`}>{school.name}</Link>
              </h3>
              <p className={styles.roles}>
                <RoleBadges roles={roles} />
              </p>
            </div>
            <Icon name="forward" className={styles.arrow} />
          </li>
        ))}
      </ul>
    </>
  )
}
