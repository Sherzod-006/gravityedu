import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '../components/Button.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { StateView } from '../components/StateView.jsx'
import { ProfileCard } from '../features/auth/components/ProfileCard.jsx'
import { MySchools } from '../features/schools/components/MySchools.jsx'
import { useSchoolsTexts } from '../features/schools/texts.js'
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
  const t = useSchoolsTexts()
  return (
    <>
      <PageHeader title={shell.profile} />
      <ProfileCard />
      <h2>{t.mine}</h2>
      <MySchools />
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
