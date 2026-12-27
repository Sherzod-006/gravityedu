import { Fragment } from 'react'
import { Icon } from '../../../components/Icon.jsx'
import { useTexts } from '../../../lib/texts.js'
import styles from './RoleBadges.module.css'

const ICONS = {
  SCHOOL_ADMIN: 'shield',
  DIRECTOR: 'staff',
  DEPUTY_DIRECTOR: 'staff',
  HEAD_OF_TEACHERS: 'teacher',
  HEAD_OF_STUDENTS: 'students',
  PRIMARY_HEAD: 'book',
  SENIOR_HEAD: 'book',
  ACADEMIC_MANAGER: 'checklist',
  TEACHER: 'teacher',
  HOMEROOM_TEACHER: 'school',
  ACCOUNTANT: 'finance',
  ADMISSION_OFFICER: 'invite',
  STUDENT: 'students',
  PARENT: 'people',
}

/**
 * Rollar: har birining o‘z belgisi va nomi. Rol hamma joyda shu ko‘rinishda chiqadi.
 * Element — tizim rolining kodi yoki maktab bergan nom, nom tarjima qilinmaydi.
 */
export function RoleBadges({ roles }) {
  const t = useTexts()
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
