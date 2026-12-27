import { useOutletContext } from 'react-router'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { holdsCard } from '../../../lib/roles.js'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { useSchoolsTexts } from '../texts.js'

function greeting(t, hour) {
  if (hour >= 5 && hour < 12) return t.morning
  if (hour >= 12 && hour < 18) return t.day
  return t.evening
}

/**
 * Bo‘limlar yon menyuda, bu yerda faqat rolga kerakli qism.
 * `statistics` shunga huquqi borga, `Card` turniketdan o‘tadigan rollarga ko‘rinadi.
 */
export function DashboardPage({ statistics, Card }) {
  const t = useSchoolsTexts()
  const { user, roles, permissions } = useOutletContext()
  const card = holdsCard(roles)
  const manages = permissions.includes('STATISTICS_VIEW')
  return (
    <>
      <PageHeader
        title={greeting(t, new Date().getHours())(user.fullName)}
        description={<RoleBadges roles={roles} />}
      />
      {card && <Card user={user} />}
      {manages && statistics}
      {!card && !manages && (
        <StateView type="empty" title={t.emptyDashboard} description={t.emptyDashboardHint} />
      )}
    </>
  )
}
