import { texts } from '../lib/texts.js'
import styles from './PageHeader.module.css'

/** Sahifa sarlavhasi. Brauzer oynasi nomini ham o‘rnatadi. */
export function PageHeader({ title, description, actions }) {
  return (
    <header className={styles.header}>
      <title>{`${title} | ${texts.brand}`}</title>
      <div className={styles.text}>
        <h1>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  )
}
