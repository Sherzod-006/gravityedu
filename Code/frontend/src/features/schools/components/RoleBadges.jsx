import { Fragment } from 'react'
import { Icon } from '../../../components/Icon.jsx'
import { useSchoolsTexts } from '../texts.js'
import styles from './RoleBadges.module.css'

const ICONS = {
  SCHOOL_ADMIN: 'shield',
  DIRECTOR: 'staff',
  ACADEMIC_MANAGER: 'checklist',
  TEACHER: 'teacher',
  ACCOUNTANT: 'finance',
  ADMISSION_OFFICER: 'invite',
  STUDENT: 'students',
  PARENT: 'people',
}

/** Rollar: har birining o‘z belgisi va nomi. Rol hamma joyda shu ko‘rinishda chiqadi. */
export function RoleBadges({ roles }) {
  const t = useSchoolsTexts()
  return (
    <span className={styles.roles}>
      {roles.map((role, index) => (
        <Fragment key={role}>
          {index > 0 && <span className="visually-hidden">, </span>}
          <span className={styles.role}>
            <Icon name={ICONS[role] ?? 'user'} className={styles.icon} />
            {t.roles[role] ?? role}
          </span>
        </Fragment>
      ))}
    </span>
  )
}
