import { Link } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { texts } from '../../lib/texts.js'
import styles from './Shell.module.css'

export function SkipLink() {
  return (
    <a className={styles.skip} href="#main">
      {texts.shell.skip}
    </a>
  )
}

export function Brand() {
  return (
    <Link to="/" className={styles.brand}>
      {texts.brand}
    </Link>
  )
}

export function MenuButton({ ref, open, onClick, controls }) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.menuButton}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
    >
      <Icon name={open ? 'close' : 'menu'} />
      {texts.shell.menu}
    </button>
  )
}
