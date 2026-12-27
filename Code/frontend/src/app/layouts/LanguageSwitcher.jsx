import { Icon } from '../../components/Icon.jsx'
import { LANGUAGES, setLanguage, useLanguage } from '../../lib/i18n.js'
import { useTexts } from '../../lib/texts.js'
import styles from './LanguageSwitcher.module.css'

/** Globus belgisi ustida ko‘rinmas `<select>`: klaviatura va mobil tanlagich brauzerniki. */
export function LanguageSwitcher() {
  const language = useLanguage()
  const { shell } = useTexts()

  return (
    <div className={styles.switcher} title={shell.language}>
      <Icon name="language" />
      <span className={styles.code} aria-hidden="true">
        {language.toUpperCase()}
      </span>
      <select
        aria-label={shell.language}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
      >
        {LANGUAGES.map(({ code, name }) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </div>
  )
}
