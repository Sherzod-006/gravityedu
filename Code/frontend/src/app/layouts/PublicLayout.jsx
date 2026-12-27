import { Link, Outlet, ScrollRestoration } from 'react-router'
import { AccountControl } from '../../features/auth/components/AccountControl.jsx'
import { BRAND } from '../../lib/texts.js'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import styles from './Shell.module.css'
import { Brand, SkipLink } from './ShellParts.jsx'
import { useShell } from './use-shell.js'

export function PublicLayout() {
  const { mainRef } = useShell()

  return (
    <div className={styles.public}>
      <SkipLink />
      <header className={styles.header}>
        <Brand />
        <div className={styles.headerActions}>
          <LanguageSwitcher />
          <AccountControl />
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>{BRAND}</p>
        {import.meta.env.DEV && <Link to="/design">Dizayn tizimi (faqat ishlab chiqishda)</Link>}
      </footer>
      <ScrollRestoration />
    </div>
  )
}
