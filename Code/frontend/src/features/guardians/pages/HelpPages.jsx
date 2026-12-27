import { useNavigate } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useRequestChild } from '../api.js'
import { LinkForm } from '../components/LinkForm.jsx'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

function Topic({ icon, title, text, action }) {
  return (
    <Card>
      <h2 className={styles.topic}>
        <Icon name={icon} className={styles.topicIcon} />
        {title}
      </h2>
      <p className={styles.muted}>{text}</p>
      {action && <div>{action}</div>}
    </Card>
  )
}

export function HelpPage() {
  const t = useGuardiansTexts().help
  return (
    <>
      <PageHeader title={t.title} description={t.lead} />
      <div className={styles.grid}>
        <Topic
          icon="checklist"
          title={t.services}
          text={t.servicesHint}
          action={
            <Button variant="primary" to="/help/services">
              {t.openServices}
            </Button>
          }
        />
        <Topic icon="info" title={t.idTitle} text={t.idText} />
      </div>
    </>
  )
}

export function ServicesPage() {
  const { help, request, create, handOver } = useGuardiansTexts()
  return (
    <>
      <PageHeader title={help.services} />
      <div className={styles.grid}>
        <Topic
          icon="people"
          title={request.title}
          text={request.hint}
          action={
            <Button variant="primary" to="/help/services/parent">
              {request.start}
            </Button>
          }
        />
        <Topic
          icon="students"
          title={create.title}
          text={create.hint}
          action={
            <Button variant="primary" to="/help/services/child">
              {create.start}
            </Button>
          }
        />
        <Topic
          icon="key"
          title={handOver.title}
          text={handOver.hint}
          action={
            <Button variant="primary" to="/help/services/handover">
              {handOver.start}
            </Button>
          }
        />
      </div>
    </>
  )
}

// Farzand qabul qilmaguncha ota-onaga uning ismi ko‘rsatilmaydi, shuning uchun qidiruv yo‘q.
const useNoLookup = () => ({ ready: true })

/** Ota-onalik so‘rovi. */
export function RequestChildPage() {
  const t = useGuardiansTexts().request
  const toast = useToast()
  const navigate = useNavigate()
  const request = useRequestChild()
  return (
    <>
      <PageHeader title={t.title} description={t.lead} />
      <Card className={styles.formCard}>
        <LinkForm
          labels={t}
          useLookup={useNoLookup}
          onSubmit={async (values) => {
            await request.mutateAsync(values)
            toast({ type: 'success', message: t.sent })
            navigate('/children')
          }}
        />
      </Card>
    </>
  )
}
