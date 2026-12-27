import { Avatar } from '../../../components/Avatar.jsx'
import { fileUrl } from '../../../lib/http.js'
import styles from './PersonLine.module.css'

/** Rasm, ism va ID: odamni adashtirmaslik uchun doim birga chiqadi. */
export function PersonLine({ person: { fullName, publicId, photoUrl }, children }) {
  return (
    <span className={styles.person}>
      <Avatar size="large" name={fullName} src={fileUrl(photoUrl)} />
      <span className={styles.text}>
        <span className={styles.name}>{fullName}</span>
        <span className={styles.id}>
          ID {publicId.slice(0, 4)} {publicId.slice(4)}
        </span>
        {children}
      </span>
    </span>
  )
}
