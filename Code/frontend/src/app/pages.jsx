import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '../components/Button.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { StateView } from '../components/StateView.jsx'
import { ClassPage } from '../features/academics/pages/ClassPage.jsx'
import { MemberActivity, MyActivity } from '../features/activity/components/ActivityList.jsx'
import { useActivityTexts } from '../features/activity/texts.js'
import { MyPresence } from '../features/attendance/components/MyPresence.jsx'
import { PresentNow } from '../features/attendance/components/PresentNow.jsx'
import { QrCode } from '../features/attendance/components/QrCode.jsx'
import { SchoolCard } from '../features/attendance/components/SchoolCard.jsx'
import { useSession } from '../features/auth/api.js'
import { PasswordField } from '../features/auth/components/PasswordField.jsx'
import { PersonDetails } from '../features/auth/components/PersonDetails.jsx'
import { PhotoEditor } from '../features/auth/components/PhotoControl.jsx'
import { ProfileView } from '../features/auth/components/ProfileView.jsx'
import { ParentNotice } from '../features/guardians/components/Notices.jsx'
import { ChildPage } from '../features/guardians/pages/ChildPage.jsx'
import { GuardiansPage } from '../features/guardians/pages/GuardiansPage.jsx'
import { HandOverPage } from '../features/guardians/pages/HandOverPage.jsx'
import { PreferencesCard } from '../features/preferences/components/PreferencesCard.jsx'
import { usePreferencesTexts } from '../features/preferences/texts.js'
import { SchoolStatistics } from '../features/reporting/components/SchoolStatistics.jsx'
import { useMySchools, useMySchoolsQuery } from '../features/schools/api.js'
import { MyRoles } from '../features/schools/components/MyRoles.jsx'
import { PersonLine } from '../features/schools/components/PersonLine.jsx'
import { DashboardPage } from '../features/schools/pages/DashboardPage.jsx'
import { MemberPage } from '../features/schools/pages/MemberPage.jsx'
import { useLanguage } from '../lib/i18n.js'
import { BRAND, useTexts } from '../lib/texts.js'
import styles from './pages.module.css'

/** `isNew` ro‘yxat kelgach aniqlanadi: xodimga yangi foydalanuvchi eslatmasi bir lahza ham chiqmasin. */
function HomeNotice() {
  return <ParentNotice isNew={useMySchoolsQuery().data?.items.length === 0} />
}

export function MyChildPage() {
  return <ChildPage PersonDetails={PersonDetails} PhotoEditor={PhotoEditor} QrCode={QrCode} />
}

export function ChildHandOverPage() {
  return <HandOverPage PasswordField={PasswordField} />
}

export function MyGuardiansPage() {
  return <GuardiansPage isStudent={useMySchools().some(({ roles }) => roles.includes('STUDENT'))} />
}

export function HomePage() {
  const texts = useTexts()
  const user = useSession().data?.user
  return (
    <div className={styles.home}>
      <title>{BRAND}</title>
      <h1 className={styles.display}>{texts.home.title}</h1>
      <p className={styles.lead}>{texts.home.lead}</p>
      {user && <HomeNotice />}
    </div>
  )
}

export function ProfilePage() {
  const { shell } = useTexts()
  const preferences = usePreferencesTexts()
  const activity = useActivityTexts()
  return (
    <>
      <PageHeader title={shell.profile} />
      <ProfileView
        roles={<MyRoles />}
        presence={<MyPresence />}
        activity={{ label: activity.title, content: <MyActivity /> }}
        appearance={{ label: preferences.title, content: <PreferencesCard /> }}
      />
    </>
  )
}

export function SchoolDashboardPage() {
  return (
    <DashboardPage
      Card={SchoolCard}
      statistics={
        <>
          <PresentNow />
          <SchoolStatistics />
        </>
      }
    />
  )
}

export function SchoolClassPage() {
  return <ClassPage PersonLine={PersonLine} />
}

export function SchoolMemberPage() {
  return <MemberPage Activity={MemberActivity} />
}

export function LoadingPage() {
  return <StateView type="loading" />
}

/** Moduli hali yozilmagan bo‘lim. `title` — menyudagi uch tilli nom. */
export function PendingPage({ title }) {
  const language = useLanguage()
  const texts = useTexts()
  return (
    <>
      <PageHeader title={title[language]} />
      <StateView type="empty" title={texts.shell.pending} description={texts.shell.pendingHint} />
    </>
  )
}

export function NotFoundPage() {
  const texts = useTexts()
  return (
    <>
      <PageHeader title={texts.errors.notFoundTitle} description={texts.errors.notFound} />
      <div>
        <Button variant="primary" to="/">
          {texts.common.toHome}
        </Button>
      </div>
    </>
  )
}

export function ErrorPage() {
  const texts = useTexts()
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return (
    <StateView
      type="error"
      title={texts.errors.pageTitle}
      description={texts.errors.unexpected}
      action={<Button onClick={() => window.location.reload()}>{texts.common.retry}</Button>}
    />
  )
}
