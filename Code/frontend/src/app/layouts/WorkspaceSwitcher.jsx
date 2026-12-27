import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '../../components/Button.jsx'
import { Icon } from '../../components/Icon.jsx'
import { StateView } from '../../components/StateView.jsx'
import { useSession } from '../../features/auth/api.js'
import { useMySchools } from '../../features/schools/api.js'
import { roleNames, useSchoolsTexts } from '../../features/schools/texts.js'
import { useTexts } from '../../lib/texts.js'
import styles from './WorkspaceSwitcher.module.css'

function Workspaces({ onSelect }) {
  const t = useSchoolsTexts()
  const { common } = useTexts()
  const { pathname } = useLocation()
  const { data, isPending, error, refetch } = useMySchools()

  if (isPending) return <StateView type="loading" />
  if (!data) {
    return (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>{common.retry}</Button>}
      />
    )
  }
  if (data.items.length === 0) {
    return <StateView type="empty" title={t.none} description={t.noneHint} />
  }
  return (
    <ul aria-label={t.mine}>
      {data.items.map(({ school, roles }) => {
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
              <span className={styles.roles}>{roleNames(t, roles)}</span>
              {current && <Icon name="success" className={styles.check} />}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Navbardagi kabinetlar: tugma ro‘yxatni ochib-yopadi. Faqat tizimga kirganlarga ko‘rinadi. */
export function WorkspaceSwitcher() {
  const t = useSchoolsTexts()
  const user = useSession().data?.user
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

  if (!user) return null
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
          <Workspaces onSelect={close} />
        </div>
      )}
    </div>
  )
}
