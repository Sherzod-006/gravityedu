import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { useSession } from '../../features/auth/api.js'
import { useChildren } from '../../features/guardians/api.js'
import { useGuardiansTexts } from '../../features/guardians/texts.js'
import { useMySchools } from '../../features/schools/api.js'
import { RoleBadges } from '../../features/schools/components/RoleBadges.jsx'
import { useSchoolsTexts } from '../../features/schools/texts.js'
import styles from './WorkspaceSwitcher.module.css'

/** Maktabga emas, shaxsga tegishli kabinetlar: ota-onada "Farzandlarim", o‘quvchida "Ota-onam". */
function usePersonalWorkspaces(schools) {
  const t = useGuardiansTexts()
  const linked = useChildren().data?.items.some(({ status }) => status === 'ACTIVE')
  const student = schools.some(({ roles }) => roles.includes('STUDENT'))
  return [
    linked && { to: '/children', name: t.children.title },
    student && { to: '/guardians', name: t.guardians.title },
  ].filter(Boolean)
}

function Workspaces({ schools, personal, onSelect }) {
  const t = useSchoolsTexts()
  const { pathname } = useLocation()
  return (
    <ul aria-label={t.mine}>
      {schools.map(({ school, roles }) => {
        const to = `/school/${school.id}`
        const current = pathname === to || pathname.startsWith(`${to}/`)
        return (
          <li key={school.id}>
            <Link
              to={to}
              className={styles.workspace}
              aria-current={current || undefined}
              onClick={onSelect}
            >
              <span className={styles.name}>{school.name}</span>
              <span className={styles.roles}>
                <RoleBadges roles={roles} />
              </span>
              {current && <Icon name="success" className={styles.check} />}
            </Link>
          </li>
        )
      })}
      {personal.map(({ to, name }) => (
        <li key={to}>
          <Link
            to={to}
            className={styles.workspace}
            aria-current={pathname === to || undefined}
            onClick={onSelect}
          >
            <span className={styles.name}>
              <Icon name="people" className={styles.personalIcon} /> {name}
            </span>
            {pathname === to && <Icon name="success" className={styles.check} />}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Switcher() {
  const t = useSchoolsTexts()
  const schools = useMySchools()
  const personal = usePersonalWorkspaces(schools)
  const { key } = useLocation()
  // Ochilgan sahifadan chiqilganda o‘zi yopiladi.
  const [openedAt, setOpenedAt] = useState(null)
  const open = openedAt === key
  const ref = useRef(null)
  const buttonRef = useRef(null)
  const close = () => setOpenedAt(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!ref.current.contains(event.target)) setOpenedAt(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  if (schools.length + personal.length === 0) return null
  return (
    <div
      ref={ref}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        event.stopPropagation()
        close()
        buttonRef.current.focus()
      }}
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !ref.current.contains(relatedTarget)) close()
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.toggle}
        aria-label={t.workspaces}
        aria-expanded={open}
        title={t.workspaces}
        onClick={() => setOpenedAt(open ? null : key)}
      >
        <Icon name="school" />
        <span className={styles.label}>{t.workspaces}</span>
        <Icon name="expand" className={styles.chevron} />
      </button>
      {open && (
        <div className={styles.panel}>
          <Workspaces schools={schools} personal={personal} onSelect={close} />
        </div>
      )}
    </div>
  )
}

/** Navbardagi kabinetlar: tugma ro‘yxatni ochib-yopadi. Maktab roli yoki bog‘langan farzandi yo‘q odamga ko‘rinmaydi. */
export function WorkspaceSwitcher() {
  return useSession().data?.user ? <Switcher /> : null
}
