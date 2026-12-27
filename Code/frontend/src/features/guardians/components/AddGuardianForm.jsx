import { Spinner } from '../../../components/Spinner.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useAddGuardian, useCandidate } from '../api.js'
import { useAnswerTexts } from '../texts.js'
import { LinkForm } from './LinkForm.jsx'
import { PersonName } from './PersonName.jsx'
import styles from './guardians.module.css'

/** ID egasining qisqa ismi: farzand begonani adashib qo‘shmasin. */
function useCandidateLookup(publicId, childId) {
  const { data, error, isFetching } = useCandidate(publicId, childId)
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

export function AddGuardianForm({ childId, onDone, onCancel }) {
  const t = useAnswerTexts(childId)
  const toast = useToast()
  const add = useAddGuardian(childId)
  return (
    <>
      <p className={styles.muted}>{t.addHint}</p>
      <LinkForm
        labels={t}
        useLookup={useCandidateLookup}
        childId={childId}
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
