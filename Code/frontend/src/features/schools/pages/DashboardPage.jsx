import { useOutletContext } from 'react-router'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { useSchoolsTexts } from '../texts.js'

const STATISTICS_ROLES = ['SCHOOL_ADMIN', 'DIRECTOR']

function greeting(t, hour) {
  if (hour >= 5 && hour < 12) return t.morning
  if (hour >= 12 && hour < 18) return t.day
  return t.evening
}

/**
 * Bo‘limlar yon menyuda, bu yerda faqat ko‘rsatkichlar.
 * `statistics` boshqa moduldan, administrator va direktorga ko‘rinadi. Qolgan rollarniki o‘z moduli bilan qo‘shiladi.
 */
export function DashboardPage({ statistics }) {
  const t = useSchoolsTexts()
  const { user, roles } = useOutletContext()
  return (
    <>
      <PageHeader
        title={greeting(t, new Date().getHours())(user.fullName)}
        description={<RoleBadges roles={roles} />}
      />
      {roles.some((role) => STATISTICS_ROLES.includes(role)) ? (
        statistics
      ) : (
        <StateView type="empty" title={t.emptyDashboard} description={t.emptyDashboardHint} />
      )}
    </>
  )
}
