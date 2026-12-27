import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useLanguage } from '../../../lib/i18n.js'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { useSchoolsTexts } from '../texts.js'
import styles from './DashboardPage.module.css'

function greeting(t, hour) {
  if (hour >= 5 && hour < 12) return t.morning
  if (hour >= 12 && hour < 18) return t.day
  return t.evening
}

// O‘zbekcha tutuq belgisi klaviaturada har xil yoziladi: o‘ = o' = oʻ.
const normalize = (text) => text.toLocaleLowerCase().replace(/[‘’ʻʼ'`]/g, '')

/** Bo‘limlarga kirish. Modullar qurilgach, ko‘rsatkich va kutilayotgan ishlar shu yerga qo‘shiladi. */
export function DashboardPage() {
  const t = useSchoolsTexts()
  const language = useLanguage()
  const { user, roles, groups } = useOutletContext()
  const [query, setQuery] = useState('')

  const needle = normalize(query.trim())
  const found = groups
    .filter((group) => group.label)
    .map((group) => ({
      ...group,
      items: group.items.filter(({ label }) => normalize(label[language]).includes(needle)),
    }))
    .filter((group) => group.items.length > 0)
  const count = found.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <>
      <PageHeader
        title={greeting(t, new Date().getHours())(user.fullName)}
        description={<RoleBadges roles={roles} />}
      />
      <TextField
        type="search"
        className={styles.search}
        label={t.findSection}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        suffix={<Icon name="search" className={styles.searchIcon} />}
      />
      <p role="status" className="visually-hidden">
        {needle && t.found(count)}
      </p>
      {count === 0 && (
        <StateView
          type="empty"
          title={t.nothingFound}
          action={<Button onClick={() => setQuery('')}>{t.clearSearch}</Button>}
        />
      )}
      {found.map((group) => (
        <section key={group.label.uz} className={styles.group}>
          <h2>{group.label[language]}</h2>
          <ul className={styles.tiles}>
            {group.items.map(({ path, icon, label, ready }) => (
              <li key={path} className={styles.tile}>
                <span className={styles.tileIcon}>
                  <Icon name={icon} />
                </span>
                <div>
                  <Link to={path}>{label[language]}</Link>
                  {!ready && <p className={styles.soon}>{t.soon}</p>}
                </div>
                <Icon name="forward" className={styles.arrow} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
