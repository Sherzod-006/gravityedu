import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { IconButton } from '../../components/IconButton.jsx'
import { MyPresence } from '../../features/attendance/components/MyPresence.jsx'
import { AccountControl } from '../../features/auth/components/AccountControl.jsx'
import { ProfileReminder } from '../../features/auth/components/ProfileReminder.jsx'
import { cx } from '../../lib/cx.js'
import { useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import styles from './Shell.module.css'
import { Brand, MenuButton, SkipLink } from './ShellParts.jsx'
import { WorkspaceSwitcher } from './WorkspaceSwitcher.jsx'
import { useShell } from './use-shell.js'
import { useSidebar } from './use-sidebar.js'

function NavGroup({ base, label, items }) {
  const language = useLanguage()
  return (
    <div className={styles.navGroup}>
      {label && <p className={styles.navGroupLabel}>{label[language]}</p>}
      <ul aria-label={label?.[language]}>
        {items.map(({ path, icon, label: itemLabel }) => (
          <li key={path}>
            <NavLink to={path ? `${base}/${path}` : base} end={!path} className={styles.navLink} title={itemLabel[language]}>
              <Icon name={icon} className={styles.navIcon} />
              <span className={styles.navText}>{itemLabel[language]}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Platform va School uchun umumiy qobiq. `context` — hudud yoki maktab, `role` — faol rol. */
export function WorkspaceLayout({ base, context, role, groups, outletContext }) {
  const texts = useTexts()
  const [collapsed, toggleCollapsed] = useSidebar()
  const { mainRef, menuButtonRef, menuOpen, toggleMenu, closeMenuOnEscape } = useShell()

  return (
    <div className={cx(styles.workspace, collapsed && styles.collapsed)}>
      <SkipLink />
      <header className={styles.header} onKeyDown={closeMenuOnEscape}>
        <Brand />
        <div className={styles.context}>
          <p className={styles.contextName}>{context}</p>
          {role && <p className={styles.contextRole}>{role}</p>}
        </div>
        <div className={styles.headerActions}>
          <WorkspaceSwitcher />
          <LanguageSwitcher />
          <AccountControl presence={<MyPresence />} />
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
        <IconButton
          icon="sidebar"
          label={collapsed ? texts.shell.expand : texts.shell.collapse}
          className={styles.collapseButton}
          aria-expanded={!collapsed}
          onClick={toggleCollapsed}
        />
        {groups.map((group, index) => (
          <NavGroup key={index} base={base} {...group} />
        ))}
      </nav>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <ProfileReminder />
        <Outlet context={outletContext} />
      </main>
      <ScrollRestoration />
    </div>
  )
}
