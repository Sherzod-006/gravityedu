import { PageHeader } from '../../../components/PageHeader.jsx'
import { MySchools } from '../components/MySchools.jsx'
import { useSchoolsTexts } from '../texts.js'

export function AccessDenied() {
  const t = useSchoolsTexts()
  return (
    <>
      <PageHeader title={t.denied} description={t.deniedHint} />
      <h2>{t.mine}</h2>
      <MySchools />
    </>
  )
}
