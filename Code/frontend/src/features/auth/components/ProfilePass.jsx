import { useRef } from 'react'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { Status } from '../../../components/Status.jsx'
import { useToast } from '../../../components/toast-context.js'
import { BRAND } from '../../../lib/texts.js'
import { missingFields, profilePercent } from '../completeness.js'
import { useAuthTexts } from '../texts.js'
import { PhotoControl } from './PhotoControl.jsx'
import styles from './ProfilePass.module.css'

/** 8 xonali ID: administrator rolni shu orqali tayinlaydi. O‘qish oson bo‘lishi uchun ikkiga bo‘linadi. */
function PublicId({ value }) {
  const t = useAuthTexts()
  const toast = useToast()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast({ type: 'success', message: t.idCopied })
    } catch {
      toast({ type: 'error', message: t.copyFailed })
    }
  }
  return (
    <div className={styles.id}>
      <p>
        <span className={styles.idLabel}>ID </span>
        <span className={styles.digits}>
          {value.slice(0, 4)} {value.slice(4)}
        </span>
      </p>
      <IconButton icon="copy" label={t.copyId} onClick={copy} />
    </div>
  )
}

/** Shaxsiy guvohnoma. `roles` — rollar ro‘yxati, `presence` — "Maktabda" chirog‘i, `onFill(field)` yetishmayotgan maydonni ochadi. */
export function ProfilePass({ user, roles, presence, onFill }) {
  const t = useAuthTexts()
  const photoRef = useRef(null)
  const percent = profilePercent(user)
  const missing = missingFields(user)

  return (
    <section className={styles.pass} aria-label={t.pass}>
      <p className={styles.band}>{BRAND}</p>
      <div className={styles.person}>
        <PhotoControl user={user} percent={percent} chooseRef={photoRef} />
        <h2 className={styles.name}>{user.fullName}</h2>
        <div className={styles.roles}>
          {presence}
          {roles}
        </div>
      </div>
      <PublicId value={user.publicId} />
      <div className={styles.progress}>
        {percent === 100 ? (
          <Status tone="success">{t.complete}</Status>
        ) : (
          <>
            <p>{t.filled(percent)}</p>
            <ul className={styles.missing} aria-label={t.toFill}>
              {missing.map((field) => (
                <li key={field}>
                  <button
                    type="button"
                    className={styles.chip}
                    onClick={() => (field === 'photoUrl' ? photoRef.current.click() : onFill(field))}
                  >
                    <Icon name="add" />
                    {t[field]}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
