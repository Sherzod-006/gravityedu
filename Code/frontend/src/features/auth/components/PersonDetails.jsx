import { useState } from 'react'
import { DETAIL_FIELDS } from '../completeness.js'
import { DETAIL_ICONS, useShownDetails } from '../shown-details.js'
import { useAuthTexts } from '../texts.js'
import { DetailForm, NameForm } from './ProfileForms.jsx'
import styles from './ProfileView.module.css'
import { SettingRow } from './SettingRow.jsx'

/**
 * Boshqa odamning ma’lumotlari (ota-ona uchun farzandniki). `locked` — tahrirlanmaydigan maydonlar.
 * `onRename` va `onSaveDetails` saqlaydi, `onSaved` keyin chaqiriladi.
 */
export function PersonDetails({ person, editable, locked = [], onRename, onSaveDetails, onSaved }) {
  const t = useAuthTexts()
  const shown = useShownDetails(person)
  const [editing, setEditing] = useState(null)
  // Tahrir paytida farzand 16 ga to‘lsa, ochiq forma ham yopiladi.
  const active = editable ? editing : null
  const row = (field) => ({ active, name: field, onEdit: setEditing, readOnly: !editable || locked.includes(field) })
  const form = {
    onCancel: () => setEditing(null),
    onSaved: () => {
      setEditing(null)
      onSaved()
    },
  }
  return (
    <ul className={styles.rows}>
      <SettingRow {...row('fullName')} icon="user" label={t.fullName} value={person.fullName}>
        <NameForm fullName={person.fullName} onSave={onRename} {...form} />
      </SettingRow>
      {DETAIL_FIELDS.map((field) => (
        <SettingRow key={field} {...row(field)} icon={DETAIL_ICONS[field]} label={t[field]} value={shown[field]}>
          <DetailForm field={field} user={person} onSave={onSaveDetails} {...form} />
        </SettingRow>
      ))}
    </ul>
  )
}
