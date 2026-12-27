import { Link } from 'react-router'
import { IconButton } from '../../components/IconButton.jsx'
import { BRAND, useTexts } from '../../lib/texts.js'
import styles from './Shell.module.css'

export function SkipLink() {
  const texts = useTexts()
  return (
    <a className={styles.skip} href="#main">
      {texts.shell.skip}
    </a>
  )
}

export function Brand() {
  return (
    <Link to="/" className={styles.brand}>
      {BRAND}
    </Link>
  )
}

export function MenuButton({ ref, open, onClick, controls }) {
  const texts = useTexts()
  return (
    <IconButton
      ref={ref}
      icon={open ? 'close' : 'menu'}
      label={texts.shell.menu}
      variant="outlined"
      className={styles.menuButton}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
    />
  )
}
