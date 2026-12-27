import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '../components/Button.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { StateView } from '../components/StateView.jsx'
import { texts } from '../lib/texts.js'
import styles from './pages.module.css'

export function HomePage() {
  return (
    <div className={styles.home}>
      <title>{texts.brand}</title>
      <h1 className={styles.display}>{texts.home.title}</h1>
      <p className={styles.lead}>{texts.home.lead}</p>
    </div>
  )
}

export function LoadingPage() {
  return <StateView type="loading" />
}

/** Moduli hali yozilmagan bo‘lim. */
export function PendingPage({ title }) {
  return (
    <>
      <PageHeader title={title} />
      <StateView type="empty" title={texts.shell.pending} description={texts.shell.pendingHint} />
    </>
  )
}

export function NotFoundPage() {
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
