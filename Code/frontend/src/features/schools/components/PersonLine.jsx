import { Link } from 'react-router'
import { Avatar } from '../../../components/Avatar.jsx'
import { fileUrl } from '../../../lib/http.js'
import styles from './PersonLine.module.css'

/** Rasm, ism va ID: odamni adashtirmaslik uchun doim birga chiqadi. `to` — profiliga havola. */
export function PersonLine({ person: { fullName, publicId, photoUrl }, to, children }) {
  return (
    <span className={styles.person}>
      <Avatar size="large" name={fullName} src={fileUrl(photoUrl)} />
      <span className={styles.text}>
        <span className={styles.name}>{to ? <Link to={to}>{fullName}</Link> : fullName}</span>
        <span className={styles.id}>
          ID {publicId.slice(0, 4)} {publicId.slice(4)}
        </span>
        {children}
      </span>
    </span>
  )
}
