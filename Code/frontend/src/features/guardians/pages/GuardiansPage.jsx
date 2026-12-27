import { PageHeader } from '../../../components/PageHeader.jsx'
import { GuardiansPanel } from '../components/GuardiansPanel.jsx'

/** O‘quvchi kabineti: "Ota-onam". */
export function GuardiansPage({ isStudent }) {
  return <GuardiansPanel isStudent={isStudent} header={PageHeader} />
}
