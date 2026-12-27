import { Card } from '../../../components/Card.jsx'
import { SegmentedControl } from '../../../components/SegmentedControl.jsx'
import { LANGUAGES, setLanguage, useLanguage } from '../../../lib/i18n.js'
import { setTheme, THEMES, useTheme } from '../../../lib/theme.js'
import { usePreferencesTexts } from '../texts.js'
import styles from './PreferencesCard.module.css'

const ICONS = { system: 'device', light: 'sun', dark: 'moon' }

/** Mavzu va til: shu brauzerda saqlanadi, serverga yuborilmaydi. */
export function PreferencesCard() {
  const t = usePreferencesTexts()
  const theme = useTheme()
  const language = useLanguage()
  return (
    <Card className={styles.card}>
      <SegmentedControl
        label={t.theme}
        value={theme}
        onChange={setTheme}
        options={THEMES.map((value) => ({ value, label: t.themes[value], icon: ICONS[value] }))}
      />
      <SegmentedControl
        label={t.language}
        value={language}
        onChange={setLanguage}
        options={LANGUAGES.map(({ code, name }) => ({ value: code, label: name, lang: code }))}
      />
    </Card>
  )
}
