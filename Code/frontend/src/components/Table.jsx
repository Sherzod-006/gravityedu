import { cx } from '../lib/cx.js'
import { useTexts } from '../lib/texts.js'
import { Button } from './Button.jsx'
import { Icon } from './Icon.jsx'
import { StateView } from './StateView.jsx'
import styles from './Table.module.css'

const ARIA_SORT = { asc: 'ascending', desc: 'descending' }

function SortButton({ column, sort, onSort }) {
  const direction = sort?.key === column.key ? sort.direction : null
  return (
    <button
      type="button"
      className={styles.sort}
      onClick={() =>
        onSort({ key: column.key, direction: direction === 'asc' ? 'desc' : 'asc' })
      }
    >
      {column.header}
      <Icon name={ARIA_SORT[direction] ?? 'sortable'} />
    </button>
  )
}

/**
 * Tor joyda satrlar kartaga aylanadi.
 *
 * columns: `{ key, header, render?, sortable?, numeric?, hideOnCard? }`
 * sort: `{ key, direction: 'asc' | 'desc' }`
 * error: `{ message, onRetry }`, empty: `StateView` proplari
 * pagination: `{ onPrevious, onNext }` — sahifa yo‘q bo‘lsa funksiya berilmaydi
 */
export function Table({
  caption,
  columns,
  rows,
  loading = false,
  error,
  empty,
  sort,
  onSort,
  pagination,
}) {
  const texts = useTexts()
  let state = null
  if (error) {
    state = (
      <StateView
        type="error"
        title={error.message}
        action={error.onRetry && <Button onClick={error.onRetry}>{texts.common.retry}</Button>}
      />
    )
  } else if (loading && !rows?.length) {
    state = <StateView type="loading" />
  } else if (!rows?.length) {
    state = <StateView type="empty" {...empty} />
  }

  // CSS `display` o‘zgarganda brauzer jadval semantikasini yo‘qotadi, shuning uchun rollar aniq yozilgan.
  return (
    <div className={styles.wrapper}>
      {state ? (
        <div className={styles.state}>{state}</div>
      ) : (
        <div
          className={cx(styles.scroll, loading && styles.busy)}
          role="region"
          aria-label={caption}
          aria-busy={loading || undefined}
          tabIndex={0}
        >
          <table role="table" className={styles.table}>
            <caption className="visually-hidden">{caption}</caption>
            <thead role="rowgroup">
              <tr role="row">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    role="columnheader"
                    scope="col"
                    className={cx(
                      column.numeric && styles.numeric,
                      !column.sortable && styles.plainHeader,
                    )}
                    aria-sort={sort?.key === column.key ? ARIA_SORT[sort.direction] : undefined}
                  >
                    {column.sortable ? (
                      <SortButton column={column} sort={sort} onSort={onSort} />
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row) => (
                <tr key={row.id} role="row">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      role="cell"
                      className={cx(
                        column.numeric && styles.numeric,
                        column.hideOnCard && styles.hideOnCard,
                      )}
                    >
                      <span className={styles.cellLabel} aria-hidden="true">
                        {column.header}
                      </span>
                      <span>{column.render ? column.render(row) : row[column.key]}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!state && pagination && (
        <div className={styles.pagination}>
          <Button disabled={!pagination.onPrevious || loading} onClick={pagination.onPrevious}>
            {texts.common.previous}
          </Button>
          <Button disabled={!pagination.onNext || loading} onClick={pagination.onNext}>
            {texts.common.next}
          </Button>
        </div>
      )}
    </div>
  )
}
