import { profilePercent } from '../completeness.js'
import { useAuthTexts } from '../texts.js'
import styles from './ProfileProgress.module.css'

/** Profil qancha to‘lgani: yozuv va chiziq. */
export function ProfileProgress({ user }) {
  const t = useAuthTexts()
  const percent = profilePercent(user)
  return (
    <label className={styles.progress}>
      {t.filled(percent)}
      <progress max="100" value={percent} />
    </label>
  )
}
