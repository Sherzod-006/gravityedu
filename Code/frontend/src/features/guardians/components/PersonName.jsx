import { Avatar } from '../../../components/Avatar.jsx'
import styles from './guardians.module.css'

export function PersonId({ publicId }) {
  return (
    <span className={styles.id}>
      ID {publicId.slice(0, 4)} {publicId.slice(4)}
    </span>
  )
}

/** Ism va ID birga: odam adashtirilmasin. `children` — qo‘shimcha qatorlar. */
export function PersonName({ fullName, publicId, children }) {
  return (
    <span className={styles.person}>
      <Avatar size="large" name={fullName} />
      <span className={styles.personText}>
        <span className={styles.name}>{fullName}</span>
        <PersonId publicId={publicId} />
        {children}
      </span>
    </span>
  )
}
