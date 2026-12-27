import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useChangePassword } from '../api.js'
import { createSchemas } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import { useInlineEdit } from '../use-inline-edit.js'
import { PasswordField } from './PasswordField.jsx'
import styles from './ProfileCard.module.css'

function PasswordForm({ onDone }) {
  const t = useAuthTexts()
  const toast = useToast()
  const change = useChangePassword()
  const schema = useMemo(() => createSchemas(t.errors).password, [t])
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })
  const { errors, isSubmitting } = formState

  useEffect(() => setFocus('currentPassword'), [setFocus])

  const save = async (values) => {
    try {
      await change.mutateAsync(values)
    } catch ({ code, message }) {
      const field = code === 'WRONG_PASSWORD' ? 'currentPassword' : 'newPassword'
      setError(field, { message }, { shouldFocus: true })
      return
    }
    toast({ type: 'success', message: t.passwordChanged })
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
      <PasswordField
        label={t.currentPassword}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <PasswordField
        label={t.newPassword}
        hint={t.newPasswordHint}
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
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

export function PasswordCard() {
  const t = useAuthTexts()
  const { editing, triggerRef, start, finish } = useInlineEdit()
  return (
    <Card>
      <h2>{t.password}</h2>
      {editing ? (
        <div className={styles.details}>
          <PasswordForm onDone={finish} />
        </div>
      ) : (
        <div>
          <Button ref={triggerRef} onClick={start}>
            {t.changePassword}
          </Button>
        </div>
      )}
    </Card>
  )
}
