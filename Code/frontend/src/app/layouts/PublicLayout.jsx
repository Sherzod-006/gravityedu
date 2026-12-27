import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { cx } from '../../lib/cx.js'
import { texts } from '../../lib/texts.js'
import { publicNav } from '../navigation.js'
import styles from './Shell.module.css'
import { Brand, MenuButton, SkipLink } from './ShellParts.jsx'
import { useShell } from './use-shell.js'

export function PublicLayout() {
  const { mainRef, menuButtonRef, menuOpen, toggleMenu, closeMenuOnEscape } = useShell()

  return (
    <div className={styles.public}>
      <SkipLink />
      <header className={styles.header} onKeyDown={closeMenuOnEscape}>
        <Brand />
        <MenuButton ref={menuButtonRef} open={menuOpen} onClick={toggleMenu} controls="public-nav" />
        <nav
          id="public-nav"
          aria-label={texts.shell.sections}
          className={cx(styles.publicNav, menuOpen && styles.open)}
        >
          <ul>
            {publicNav.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} className={styles.navLink}>
                  {label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/me" className={styles.navLink}>
                {texts.shell.profile}
              </NavLink>
            </li>
          </ul>
        </nav>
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
