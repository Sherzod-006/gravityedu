import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { cx } from '../../lib/cx.js'
import { texts } from '../../lib/texts.js'
import styles from './Shell.module.css'
import { Brand, MenuButton, SkipLink } from './ShellParts.jsx'
import { useShell } from './use-shell.js'

function NavGroup({ base, label, items }) {
  return (
    <div className={styles.navGroup}>
      {label && <p className={styles.navGroupLabel}>{label}</p>}
      <ul aria-label={label}>
        {items.map(({ path, label: itemLabel }) => (
          <li key={path}>
            <NavLink to={path ? `${base}/${path}` : base} end={!path} className={styles.navLink}>
              {itemLabel}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Personal, Platform va School uchun umumiy qobiq. `context` — hudud yoki maktab, `role` — faol rol. */
export function WorkspaceLayout({ base, context, role, groups }) {
  const { mainRef, menuButtonRef, menuOpen, toggleMenu, closeMenuOnEscape } = useShell()

  return (
    <div className={styles.workspace}>
      <SkipLink />
      <header className={styles.header} onKeyDown={closeMenuOnEscape}>
        <Brand />
        <div className={styles.context}>
          <p className={styles.contextName}>{context}</p>
          {role && <p className={styles.contextRole}>{role}</p>}
        </div>
        <Link to="/me" className={styles.profileLink}>
          {texts.shell.profile}
        </Link>
        <MenuButton
          ref={menuButtonRef}
          open={menuOpen}
          onClick={toggleMenu}
          controls="workspace-nav"
        />
      </header>
      <nav
        id="workspace-nav"
        aria-label={texts.shell.sections}
        className={cx(styles.sidebar, menuOpen && styles.open)}
        onKeyDown={closeMenuOnEscape}
      >
        {groups.map((group, index) => (
          <NavGroup key={group.label ?? index} base={base} {...group} />
        ))}
      </nav>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
