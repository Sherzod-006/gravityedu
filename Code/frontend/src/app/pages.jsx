import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '../components/Button.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { StateView } from '../components/StateView.jsx'
import { DetailsCard } from '../features/auth/components/DetailsCard.jsx'
import { LogoutButton } from '../features/auth/components/LogoutButton.jsx'
import { PasswordCard } from '../features/auth/components/PasswordCard.jsx'
import { ProfileCard } from '../features/auth/components/ProfileCard.jsx'
import { SessionsCard } from '../features/auth/components/SessionsCard.jsx'
import { PreferencesCard } from '../features/preferences/components/PreferencesCard.jsx'
import { MyRolesCard } from '../features/schools/components/MyRolesCard.jsx'
import { useLanguage } from '../lib/i18n.js'
import { BRAND, useTexts } from '../lib/texts.js'
import styles from './pages.module.css'

export function HomePage() {
  const texts = useTexts()
  return (
    <div className={styles.home}>
      <title>{BRAND}</title>
      <h1 className={styles.display}>{texts.home.title}</h1>
      <p className={styles.lead}>{texts.home.lead}</p>
    </div>
  )
}

export function ProfilePage() {
  const { shell } = useTexts()
  return (
    <>
      <PageHeader title={shell.profile} />
      <ProfileCard />
      <DetailsCard />
      <MyRolesCard />
      <PreferencesCard />
      <PasswordCard />
      <SessionsCard />
      <div>
        <LogoutButton />
      </div>
    </>
  )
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
