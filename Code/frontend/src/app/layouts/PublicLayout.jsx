import { Link, Outlet, ScrollRestoration } from 'react-router'
import { AuthButton } from '../../features/auth/components/AuthButton.jsx'
import { texts } from '../../lib/texts.js'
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
        <AuthButton className={styles.headerAction} />
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>{texts.brand}</p>
        {import.meta.env.DEV && <Link to="/design">Dizayn tizimi (faqat ishlab chiqishda)</Link>}
      </footer>
      <ScrollRestoration />
    </div>
  )
}
