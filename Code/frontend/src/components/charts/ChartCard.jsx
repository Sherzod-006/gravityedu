import { useState } from 'react'
import { cx } from '../../lib/cx.js'
import { useTexts } from '../../lib/texts.js'
import { Card } from '../Card.jsx'
import { IconButton } from '../IconButton.jsx'
import { StateView } from '../StateView.jsx'
import { Table } from '../Table.jsx'
import styles from './ChartCard.module.css'

/**
 * Diagramma ramkasi: sarlavha, izohlar va jadval ko‘rinishi.
 *
 * legend: `[{ key, label, color, value? }]`, table: `{ columns, rows }`
 * empty: ma’lumot bo‘lmasa `StateView` proplari
 */
export function ChartCard({ title, note, legend, table, empty, className, children }) {
  const { common } = useTexts()
  const [asTable, setAsTable] = useState(false)
  return (
    <Card className={cx(styles.card, className)}>
      <div className={styles.header}>
        <h3>{title}</h3>
        {table && !empty && (
          <IconButton
            icon={asTable ? 'reports' : 'table'}
            label={`${title}: ${(asTable ? common.showChart : common.showTable).toLocaleLowerCase()}`}
            onClick={() => setAsTable(!asTable)}
          />
        )}
      </div>
      {empty && <StateView type="empty" {...empty} />}
      {!empty && asTable && <Table caption={title} {...table} />}
      {!empty && !asTable && (
        <>
          {legend && (
            <ul className={styles.legend}>
              {legend.map(({ key, label, color, value }) => (
                <li key={key}>
                  <span className={styles.swatch} style={{ background: color }} />
                  {label}
                  {value !== undefined && <strong>{value}</strong>}
                </li>
              ))}
            </ul>
          )}
          {children}
        </>
      )}
      {!empty && note && <p className={styles.note}>{note}</p>}
    </Card>
  )
}
