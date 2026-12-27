import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useTexts } from '../../../lib/texts.js'
import { useSession } from '../api.js'
import { useAuthTexts } from '../texts.js'
import { AuthForm } from './AuthForm.jsx'
import styles from './RequireSession.module.css'

/**
 * Kirilmagan bo‘lsa `children` o‘rniga kirish formasini ko‘rsatadi, manzil o‘zgarmaydi.
 * `Frame` — shu holatlar qobig‘i. Bu qulaylik: haqiqiy himoya serverda.
 */
export function RequireSession({ frame: Frame, children }) {
  const t = useAuthTexts()
  const { common } = useTexts()
  const { data, isPending, error, refetch } = useSession()
  const user = data?.user

  if (user) return children
  if (isPending) {
    return (
      <Frame>
        <StateView type="loading" />
      </Frame>
    )
  }
  if (!data) {
    return (
      <Frame>
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      </Frame>
    )
  }
  return (
    <Frame>
      <PageHeader title={t.required} description={t.requiredHint} />
      <Card className={styles.card}>
        <AuthForm />
      </Card>
    </Frame>
  )
}
