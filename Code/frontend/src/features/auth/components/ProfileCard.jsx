import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { Card } from '../../../components/Card.jsx'
import { TextField } from '../../../components/Field.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useChangeEmail, useRename, useSession } from '../api.js'
import { createSchemas } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import { useInlineEdit } from '../use-inline-edit.js'
import { InlineForm } from './InlineForm.jsx'
import { PasswordField } from './PasswordField.jsx'
import { PhotoControl } from './PhotoControl.jsx'
import styles from './ProfileCard.module.css'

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
    <InlineForm onSubmit={handleSubmit(save)} onCancel={onDone} isSubmitting={isSubmitting}>
      <TextField
        label={t.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
    </InlineForm>
  )
}

function EmailForm({ onDone }) {
  const t = useAuthTexts()
  const toast = useToast()
  const change = useChangeEmail()
  const schema = useMemo(() => createSchemas(t.errors).email, [t])
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', currentPassword: '' },
  })
  const { errors, isSubmitting } = formState

  useEffect(() => setFocus('email'), [setFocus])

  const save = async (values) => {
    try {
      await change.mutateAsync(values)
    } catch ({ code, message }) {
      const field = code === 'WRONG_PASSWORD' ? 'currentPassword' : 'email'
      setError(field, { message }, { shouldFocus: true })
      return
    }
    toast({ type: 'success', message: t.emailChanged })
    onDone()
  }

  return (
    <InlineForm onSubmit={handleSubmit(save)} onCancel={onDone} isSubmitting={isSubmitting}>
      <TextField
        type="email"
        label={t.newEmail}
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <PasswordField
        label={t.confirmPassword}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
    </InlineForm>
  )
}

/** 8 xonali ID: administrator rolni shu orqali tayinlaydi. O‘qish oson bo‘lishi uchun ikkiga bo‘linadi. */
function PublicId({ value }) {
  const t = useAuthTexts()
  const toast = useToast()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast({ type: 'success', message: t.idCopied })
    } catch {
      toast({ type: 'error', message: t.copyFailed })
    }
  }
  return (
    <div className={styles.row}>
      <p className={styles.publicId}>
        ID: {value.slice(0, 4)} {value.slice(4)}
      </p>
      <IconButton icon="copy" label={t.copyId} onClick={copy} />
    </div>
  )
}

/** Kirgan shaxsning rasmi, ID raqami, ismi va emaili: hammasi shu yerda tahrirlanadi. */
export function ProfileCard() {
  const t = useAuthTexts()
  const { user } = useSession().data
  const name = useInlineEdit()
  const email = useInlineEdit()

  return (
    <Card>
      <div className={styles.profile}>
        <PhotoControl user={user} />
        <div className={styles.details}>
          {name.editing ? (
            <NameForm fullName={user.fullName} onDone={name.finish} />
          ) : (
            <div className={styles.row}>
              <h2>{user.fullName}</h2>
              <IconButton ref={name.triggerRef} icon="edit" label={t.editName} onClick={name.start} />
            </div>
          )}
          {email.editing ? (
            <EmailForm onDone={email.finish} />
          ) : (
            <div className={styles.row}>
              <p className={styles.email}>{user.email}</p>
              <IconButton ref={email.triggerRef} icon="edit" label={t.editEmail} onClick={email.start} />
            </div>
          )}
          <PublicId value={user.publicId} />
        </div>
      </div>
    </Card>
  )
}
