import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { cx } from '../../lib/cx.js'
import { useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import styles from './Shell.module.css'
import { Brand, MenuButton, SkipLink } from './ShellParts.jsx'
import { useShell } from './use-shell.js'

function NavGroup({ base, label, items }) {
  const language = useLanguage()
  return (
    <div className={styles.navGroup}>
      {label && <p className={styles.navGroupLabel}>{label[language]}</p>}
      <ul aria-label={label?.[language]}>
        {items.map(({ path, label: itemLabel }) => (
          <li key={path}>
            <NavLink to={path ? `${base}/${path}` : base} end={!path} className={styles.navLink}>
              {itemLabel[language]}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Personal, Platform va School uchun umumiy qobiq. `context` — hudud yoki maktab, `role` — faol rol. */
export function WorkspaceLayout({ base, context, role, groups }) {
  const texts = useTexts()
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
        <div className={styles.headerActions}>
          <Link to="/me" className={styles.profileLink}>
            {texts.shell.profile}
          </Link>
          <LanguageSwitcher />
          <MenuButton
            ref={menuButtonRef}
            open={menuOpen}
            onClick={toggleMenu}
            controls="workspace-nav"
          />
        </div>
      </header>
      <nav
        id="workspace-nav"
        aria-label={texts.shell.sections}
        className={cx(styles.sidebar, menuOpen && styles.open)}
        onKeyDown={closeMenuOnEscape}
      >
        {groups.map((group, index) => (
          <NavGroup key={index} base={base} {...group} />
        ))}
      </nav>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
