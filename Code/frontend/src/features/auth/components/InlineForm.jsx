import { Button } from '../../../components/Button.jsx'
import { useAuthTexts } from '../texts.js'
import styles from './ProfileCard.module.css'

/** Kartada shu yerda ochiladigan forma: Enter saqlaydi, Esc yopadi. */
export function InlineForm({ onSubmit, onCancel, isSubmitting, children }) {
  const t = useAuthTexts()
  return (
    <form
      className={styles.form}
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isSubmitting) onCancel()
      }}
      noValidate
    >
      {children}
      <div className={styles.actions}>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {t.save}
        </Button>
        <Button disabled={isSubmitting} onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </form>
  )
}
