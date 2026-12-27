import { useState } from 'react'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { TextareaField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useAcceptGuardian, useGuardians, useRejectGuardian } from '../api.js'
import { AddGuardianForm } from './AddGuardianForm.jsx'
import { PersonName } from './PersonName.jsx'
import styles from './guardians.module.css'
import { useAnswerTexts, useGuardiansTexts } from '../texts.js'

const focusMain = () => setTimeout(() => document.getElementById('main')?.focus())

/** Sabab majburiy: uni maktab xodimlari ko‘radi. */
function RejectForm({ childId, link, onDone, onCancel }) {
  const { guardians: t, children } = useGuardiansTexts()
  const toast = useToast()
  const reject = useRejectGuardian(childId)
  const [reason, setReason] = useState('')
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    if (reject.isPending) return
    if (reason.trim().length < 3) {
      setError(t.reasonInvalid)
      event.currentTarget.elements.reason.focus()
      return
    }
    try {
      await reject.mutateAsync({ id: link.id, reason })
    } catch ({ message }) {
      setError(message)
      return
    }
    toast({ type: 'success', message: t.rejected })
    onDone()
  }

  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <PersonName {...link} />
      <TextareaField
        name="reason"
        label={t.reason}
        hint={t.reasonHint}
        error={error}
        value={reason}
        maxLength={500}
        onChange={(event) => {
          setReason(event.target.value)
          setError(null)
        }}
        data-autofocus
      />
      <div className={styles.actions}>
        <Button onClick={onCancel}>{children.cancel}</Button>
        <Button type="submit" variant="danger" loading={reject.isPending}>
          {t.reject}
        </Button>
      </div>
    </form>
  )
}

function Guardian({ link, children }) {
  const { relationships } = useGuardiansTexts()
  return (
    <Card>
      <PersonName {...link}>
        <span className={styles.muted}>{relationships[link.relationship]}</span>
      </PersonName>
      {children}
    </Card>
  )
}

/**
 * Kelgan so‘rovlarga javob va ota-ona qo‘shish. `childId` — hisobi yo‘q farzand o‘rniga ota-onasi.
 * `header` — sarlavha: alohida sahifada va farzand sahifasida har xil.
 */
export function GuardiansPanel({ childId, isStudent, header: Header }) {
  const t = useAnswerTexts(childId)
  const { common } = useTexts()
  const toast = useToast()
  const { data, error, refetch } = useGuardians(childId)
  const accept = useAcceptGuardian(childId)
  const [adding, setAdding] = useState(false)
  const [rejecting, setRejecting] = useState(null)
  const pending = data?.items.filter(({ status }) => status === 'PENDING') ?? []
  const linked = data?.items.filter(({ status }) => status === 'ACTIVE') ?? []

  const onAccept = async (id) => {
    try {
      await accept.mutateAsync(id)
      toast({ type: 'success', message: t.accepted })
      focusMain()
    } catch ({ message }) {
      toast({ type: 'error', message })
    }
  }
  const add = isStudent && (
    <Button variant="primary" onClick={() => setAdding(true)}>
      <Icon name="add" />
      {t.add}
    </Button>
  )

  return (
    <>
      <Header title={t.title} actions={data?.items.length > 0 && add} />
      {!data && !error && <StateView type="loading" />}
      {!data && error && (
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data?.items.length === 0 && (
        <StateView
          type="empty"
          title={isStudent ? t.empty : t.notStudent}
          description={isStudent && t.emptyHint}
          action={add}
        />
      )}
      {pending.length > 0 && (
        <section className={styles.section} aria-labelledby="guardian-requests">
          <h2 id="guardian-requests">{t.requests}</h2>
          <p className={styles.muted}>{t.warning}</p>
          <div className={styles.grid}>
            {pending.map((link) => (
              <Guardian key={link.id} link={link}>
                <div className={styles.answers}>
                  <Button
                    variant="primary"
                    aria-label={t.acceptLabel(link.fullName)}
                    loading={accept.isPending && accept.variables === link.id}
                    onClick={() => onAccept(link.id)}
                  >
                    {t.accept}
                  </Button>
                  <Button aria-label={t.rejectLabel(link.fullName)} onClick={() => setRejecting(link)}>
                    {t.reject}
                  </Button>
                </div>
              </Guardian>
            ))}
          </div>
        </section>
      )}
      {linked.length > 0 && (
        <section className={styles.section} aria-labelledby="guardian-linked">
          <h2 id="guardian-linked">{t.linked}</h2>
          <div className={styles.grid}>
            {linked.map((link) => (
              <Guardian key={link.id} link={link} />
            ))}
          </div>
        </section>
      )}
      <Dialog open={adding} title={t.add} onClose={() => setAdding(false)}>
        {adding && <AddGuardianForm childId={childId} onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />}
      </Dialog>
      <Dialog open={rejecting !== null} title={t.rejectTitle} onClose={() => setRejecting(null)}>
        {rejecting && (
          <RejectForm
            childId={childId}
            link={rejecting}
            onCancel={() => setRejecting(null)}
            onDone={() => {
              setRejecting(null)
              focusMain()
            }}
          />
        )}
      </Dialog>
    </>
  )
}
