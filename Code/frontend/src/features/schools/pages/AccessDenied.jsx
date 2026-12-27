import { Button } from '../../../components/Button.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { useSchoolsTexts } from '../texts.js'

export function AccessDenied() {
  const t = useSchoolsTexts()
  return (
    <>
      <PageHeader title={t.denied} description={t.deniedHint} />
      <div>
        <Button variant="primary" to="/me">
          {t.toMine}
        </Button>
      </div>
    </>
  )
}
