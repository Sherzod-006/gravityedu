import { useId, useRef } from 'react'
import { Icon } from './Icon.jsx'
import styles from './Tabs.module.css'

const STEPS = { ArrowRight: 1, ArrowLeft: -1 }

/** Bo‘limlar. `tabs`: `[{ id, label, icon }]`, `children` — tanlangan bo‘lim mazmuni. */
export function Tabs({ label, tabs, value, onChange, children }) {
  const id = useId()
  const listRef = useRef(null)

  const onKeyDown = (event) => {
    const step = STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const index = tabs.findIndex((tab) => tab.id === value)
    const next = (index + step + tabs.length) % tabs.length
    onChange(tabs[next].id)
    listRef.current.children[next].focus()
  }

  return (
    <div className={styles.tabs}>
      <div ref={listRef} role="tablist" aria-label={label} className={styles.list} onKeyDown={onKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${id}-${tab.id}`}
            aria-selected={tab.id === value}
            aria-controls={`${id}-panel`}
            tabIndex={tab.id === value ? 0 : -1}
            className={styles.tab}
            onClick={() => onChange(tab.id)}
          >
            <Icon name={tab.icon} />
            {tab.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${value}`} className={styles.panel}>
        {children}
      </div>
    </div>
  )
}
