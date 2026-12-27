import { Link, Outlet, ScrollRestoration } from 'react-router'
import { MyPresence } from '../../features/attendance/components/MyPresence.jsx'
import { AccountControl } from '../../features/auth/components/AccountControl.jsx'
import { ProfileReminder } from '../../features/auth/components/ProfileReminder.jsx'
import { useGuardiansTexts } from '../../features/guardians/texts.js'
import { BRAND } from '../../lib/texts.js'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import styles from './Shell.module.css'
import { Brand, SkipLink } from './ShellParts.jsx'
import { StudentNotice } from './StudentNotice.jsx'
import { WorkspaceSwitcher } from './WorkspaceSwitcher.jsx'
import { useShell } from './use-shell.js'

/** `children` berilmasa ichki yo‘l (`Outlet`) ko‘rsatiladi. */
export function PublicLayout({ children }) {
  const { mainRef } = useShell()
  const { help } = useGuardiansTexts()

  return (
    <div className={styles.public}>
      <SkipLink />
      <header className={styles.header}>
        <Brand />
        <div className={styles.headerActions}>
          <WorkspaceSwitcher />
          <LanguageSwitcher />
          <AccountControl presence={<MyPresence />} />
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <StudentNotice />
        <ProfileReminder />
        {children ?? <Outlet />}
      </main>
      <footer className={styles.footer}>
        <p>{BRAND}</p>
        <Link to="/help">{help.title}</Link>
        {import.meta.env.DEV && <Link to="/design">Dizayn tizimi (faqat ishlab chiqishda)</Link>}
      </footer>
      <ScrollRestoration />
    </div>
  )
}
