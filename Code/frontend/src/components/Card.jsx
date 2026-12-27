import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import styles from './Card.module.css'
import { StateView } from './StateView.jsx'
import { Status } from './Status.jsx'

export function Card({ selected = false, loading = false, className, children, ...rest }) {
  const texts = useTexts()
  return (
    <div
      {...rest}
      className={cx(styles.card, selected && styles.selected, className)}
      aria-busy={loading || undefined}
    >
      {selected && <Status tone="success">{texts.common.selected}</Status>}
      {loading ? <StateView type="loading" /> : children}
    </div>
  )
}
