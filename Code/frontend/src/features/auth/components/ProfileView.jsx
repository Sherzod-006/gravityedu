import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Tabs } from '../../../components/Tabs.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDate } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useTexts } from '../../../lib/texts.js'
import { useSession } from '../api.js'
import { DETAIL_FIELDS, nextMissingDetail } from '../completeness.js'
import { useAuthTexts } from '../texts.js'
import { LogoutButton } from './LogoutButton.jsx'
import { DetailForm, EmailForm, NameForm, PasswordForm } from './ProfileForms.jsx'
import { ProfilePass } from './ProfilePass.jsx'
import styles from './ProfileView.module.css'
import { SessionsCard } from './SessionsCard.jsx'
import { SettingRow } from './SettingRow.jsx'

const ICONS = { birthDate: 'calendar', phone: 'phone', region: 'pin', district: 'school', address: 'home' }

/** +998901234567 → +998 90 123 45 67. Boshqa davlat raqami o‘zicha qoladi. */
const formatPhone = (phone) =>
  phone.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')

/**
 * Profil: guvohnoma va bo‘limlar. Tanlangan bo‘lim manzilda (`?tab=`) turadi.
 * `roles`, `presence`, `activity` va `appearance` (`{ label, content }`) boshqa modullardan, sahifa ularni birlashtiradi.
 */
export function ProfileView({ roles, presence, activity, appearance }) {
  const t = useAuthTexts()
  const { regions } = useTexts()
  const toast = useToast()
  const language = useLanguage()
  const { user } = useSession().data
  const { state } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  // Eslatmadan kelinganda bo‘sh maydonlar birin-ketin ochiladi.
  const [active, setActive] = useState(() => (state?.fillProfile ? nextMissingDetail(user) : null))
  const [filling, setFilling] = useState(active !== null)

  useEffect(() => {
    // Sahifa yangilansa forma o‘zi qayta ochilmasin.
    if (state?.fillProfile) navigate('.', { replace: true, state: null, preventScrollReset: true })
  }, [state, navigate])

  const tabs = [
    { id: 'details', label: t.details, icon: 'user' },
    { id: 'security', label: t.security, icon: 'shield' },
    { id: 'activity', label: activity.label, icon: 'history' },
    { id: 'appearance', label: appearance.label, icon: 'palette' },
  ]
  const tab = tabs.some(({ id }) => id === params.get('tab')) ? params.get('tab') : 'details'

  const stop = () => {
    setActive(null)
    setFilling(false)
  }
  const openTab = (id) => {
    stop()
    setParams(id === 'details' ? {} : { tab: id }, { replace: true, preventScrollReset: true })
  }
  const edit = (field) => {
    setFilling(false)
    setActive(field)
  }
  const onDetailSaved = () => {
    const next = filling ? nextMissingDetail(user, active) : null
    if (next) {
      setActive(next)
      return
    }
    toast({ type: 'success', message: t.detailsSaved })
    stop()
  }

  const shown = {
    ...user,
    birthDate: user.birthDate && formatDate(user.birthDate, language),
    phone: user.phone && formatPhone(user.phone),
    region: user.region && (regions[user.region] ?? user.region),
  }
  const row = { active, onEdit: edit }
  const form = { onSaved: stop, onCancel: stop }

  return (
    <div className={styles.layout}>
      <ProfilePass
        user={user}
        roles={roles}
        presence={presence}
        onFill={(field) => {
          if (tab !== 'details') openTab('details')
          edit(field)
        }}
      />
      <Tabs label={t.sections} tabs={tabs} value={tab} onChange={openTab}>
        {tab === 'details' && (
          <ul className={styles.rows}>
            <SettingRow {...row} name="fullName" icon="user" label={t.fullName} value={user.fullName}>
              <NameForm fullName={user.fullName} {...form} />
            </SettingRow>
            {DETAIL_FIELDS.map((field) => (
              <SettingRow
                key={field}
                {...row}
                name={field}
                icon={ICONS[field]}
                label={t[field]}
                value={shown[field]}
              >
                <DetailForm field={field} user={user} onSaved={onDetailSaved} onCancel={stop} />
              </SettingRow>
            ))}
          </ul>
        )}
        {tab === 'security' && (
          <>
            <ul className={styles.rows}>
              <SettingRow {...row} name="email" icon="mail" label={t.email} value={user.email}>
                <EmailForm {...form} />
              </SettingRow>
              <SettingRow
                {...row}
                name="password"
                icon="key"
                label={t.password}
                value={<span aria-hidden="true">••••••••</span>}
              >
                <PasswordForm {...form} />
              </SettingRow>
            </ul>
            <SessionsCard />
            <div>
              <LogoutButton />
            </div>
          </>
        )}
        {tab === 'activity' && activity.content}
        {tab === 'appearance' && appearance.content}
      </Tabs>
    </div>
  )
}
