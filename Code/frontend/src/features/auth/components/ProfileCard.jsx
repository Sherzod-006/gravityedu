import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { TextField } from '../../../components/Field.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useRename, useSession } from '../api.js'
import { createSchemas } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import styles from './ProfileCard.module.css'

const initials = (fullName) =>
  fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toLocaleUpperCase()

function NameForm({ fullName, onDone }) {
  const t = useAuthTexts()
  const toast = useToast()
  const rename = useRename()
  const schema = useMemo(() => createSchemas(t.errors).profile, [t])
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName },
  })
  const { errors, isSubmitting } = formState

  useEffect(() => setFocus('fullName', { shouldSelect: true }), [setFocus])

  const save = async (values) => {
    if (values.fullName !== fullName) {
      try {
        await rename.mutateAsync(values)
      } catch ({ message }) {
        setError('fullName', { message })
        return
      }
      toast({ type: 'success', message: t.renamed })
    }
    onDone()
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(save)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isSubmitting) onDone()
      }}
      noValidate
    >
      <TextField
        label={t.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {t.save}
        </Button>
        <Button disabled={isSubmitting} onClick={onDone}>
          {t.cancel}
        </Button>
      </div>
    </form>
  )
}

/** Kirgan shaxsning ismi (shu yerda tahrirlanadi) va emaili. */
export function ProfileCard() {
  const t = useAuthTexts()
  const { user } = useSession().data
  const [editing, setEditing] = useState(false)
  const editRef = useRef(null)
  const returnFocus = useRef(false)

  useEffect(() => {
    if (editing || !returnFocus.current) return
    returnFocus.current = false
    editRef.current.focus()
  }, [editing])

  return (
    <Card>
      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {initials(user.fullName)}
        </span>
        <div className={styles.details}>
          {editing ? (
            <NameForm
              fullName={user.fullName}
              onDone={() => {
                returnFocus.current = true
                setEditing(false)
              }}
            />
          ) : (
            <div className={styles.nameRow}>
              <h2>{user.fullName}</h2>
              <IconButton
                ref={editRef}
                icon="edit"
                label={t.editName}
                onClick={() => setEditing(true)}
              />
            </div>
          )}
          <p className={styles.email}>{user.email}</p>
        </div>
      </div>
    </Card>
  )
}
