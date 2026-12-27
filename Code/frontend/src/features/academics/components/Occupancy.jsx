import { Status } from '../../../components/Status.jsx'
import { useAcademicsTexts } from '../texts.js'
import styles from './academics.module.css'

/** Sinf to‘lganligi: chiziq bezak, son va holat doim matnda. */
export function Occupancy({ group: { studentCount, capacity } }) {
  const t = useAcademicsTexts()
  const free = capacity - studentCount
  return (
    <div className={styles.occupancy}>
      <p>{t.occupancy(studentCount, capacity)}</p>
      <div className={styles.track} aria-hidden="true">
        <span
          className={free > 0 ? undefined : styles.trackFull}
          style={{ width: `${Math.min(100, (studentCount / capacity) * 100)}%` }}
        />
      </div>
      {free > 0 ? (
        <p className={styles.muted}>{t.free(free)}</p>
      ) : (
        <Status tone="warning">{free < 0 ? t.over(-free) : t.full}</Status>
      )}
    </div>
  )
}
