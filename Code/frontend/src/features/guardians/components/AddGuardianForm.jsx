import { Spinner } from '../../../components/Spinner.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useAddGuardian, useCandidate } from '../api.js'
import { useGuardiansTexts } from '../texts.js'
import { LinkForm } from './LinkForm.jsx'
import { PersonName } from './PersonName.jsx'
import styles from './guardians.module.css'

/** ID egasining qisqa ismi: farzand begonani adashib qo‘shmasin. */
function useCandidateLookup(publicId) {
  const { data, error, isFetching } = useCandidate(publicId)
  return {
    ready: Boolean(data),
    error: error?.message,
    content: (
      <div role="status">
        {isFetching && !data && <Spinner />}
        {data && (
          <div className={styles.found}>
            <PersonName fullName={data.shortName} publicId={data.publicId} />
          </div>
        )}
      </div>
    ),
  }
}

export function AddGuardianForm({ onDone, onCancel }) {
  const t = useGuardiansTexts().guardians
  const toast = useToast()
  const add = useAddGuardian()
  return (
    <>
      <p className={styles.muted}>{t.addHint}</p>
      <LinkForm
        labels={t}
        useLookup={useCandidateLookup}
        onCancel={onCancel}
        onSubmit={async (values) => {
          await add.mutateAsync(values)
          toast({ type: 'success', message: t.added })
          onDone()
        }}
      />
    </>
  )
}
