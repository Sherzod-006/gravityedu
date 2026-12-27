import { useId } from 'react'
import { matchPath, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { IconButton } from '../../components/IconButton.jsx'
import { AccountControl } from '../../features/auth/components/AccountControl.jsx'
import { ProfileReminder } from '../../features/auth/components/ProfileReminder.jsx'
import { cx } from '../../lib/cx.js'
import { useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'
import { LanguageSwitcher } from './LanguageSwitcher.jsx'
import styles from './Shell.module.css'
import { Brand, MenuButton, SkipLink } from './ShellParts.jsx'
import { StudentNotice } from './StudentNotice.jsx'
import { WorkspaceSwitcher } from './WorkspaceSwitcher.jsx'
import { useNavGroups } from './use-nav-groups.js'
import { useShell } from './use-shell.js'
import { useSidebar } from './use-sidebar.js'

function NavGroup({ base, label, items, closed, onToggle }) {
  const language = useLanguage()
  const listId = useId()
  const { pathname } = useLocation()
  // Yopiq guruhda ochiq sahifa bo‘lsa, belgisi guruh nomiga o‘tadi.
  const holdsCurrent =
    closed && items.some(({ path }) => matchPath({ path: `${base}/${path}`, end: false }, pathname))
  return (
    <div className={cx(styles.navGroup, closed && styles.closed)}>
      {label && (
        <button
          type="button"
          className={cx(styles.navGroupToggle, holdsCurrent && styles.holdsCurrent)}
          aria-expanded={!closed}
          aria-controls={listId}
          onClick={onToggle}
        >
          <span className={styles.navText}>{label[language]}</span>
          <Icon name="expand" className={styles.navChevron} />
        </button>
      )}
      <ul id={listId} aria-label={label?.[language]}>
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
  const [closedGroups, toggleGroup] = useNavGroups()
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
          <AccountControl />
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
          <NavGroup
            key={group.id ?? index}
            base={base}
            label={group.label}
            items={group.items}
            closed={closedGroups.includes(group.id)}
            onToggle={() => toggleGroup(group.id)}
          />
        ))}
      </nav>
      <main id="main" ref={mainRef} tabIndex={-1} className={styles.main}>
        <StudentNotice />
        <ProfileReminder />
        <Outlet context={outletContext} />
      </main>
      <ScrollRestoration />
    </div>
  )
}
