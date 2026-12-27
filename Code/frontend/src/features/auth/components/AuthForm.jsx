import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '../../../components/Button.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { cx } from '../../../lib/cx.js'
import { useEnter } from '../api.js'
import { createSchemas, PASSWORD_MIN } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import styles from './AuthForm.module.css'

const MODES = ['login', 'register']

function PasswordProgress({ control }) {
  const t = useAuthTexts()
  const left = PASSWORD_MIN - useWatch({ control, name: 'password' }).length
  const enough = left <= 0
  return (
    <p className={cx(styles.progress, enough && styles.valid)}>
      <Icon name={enough ? 'success' : 'info'} />
      {enough ? t.passwordEnough : t.passwordLeft(left)}
    </p>
  )
}

/** Muvaffaqiyatda sessiya yangilanadi va berilgan bo‘lsa `onEntered(user)` chaqiriladi. */
export function AuthForm({ onEntered }) {
  const t = useAuthTexts()
  const schemas = useMemo(() => createSchemas(t.errors), [t])
  const [mode, setMode] = useState('login')
  const [visible, setVisible] = useState(false)
  const enter = useEnter()
  const { register, control, handleSubmit, clearErrors, setError, formState } = useForm({
    resolver: zodResolver(schemas[mode]),
    defaultValues: { fullName: '', email: '', password: '' },
  })
  const { errors, isSubmitting } = formState
  const registering = mode === 'register'

  const switchTo = (next) => {
    setMode(next)
    clearErrors()
  }

  const submit = async (values) => {
    try {
      const { user } = await enter.mutateAsync({ mode, values })
      onEntered?.(user)
    } catch (error) {
      // Maydon matnlari serverda faqat o‘zbekcha, shuning uchun tarjima qilingan umumiy xabar olinadi.
      const { message } = error
      const fields = Object.keys(error.fieldErrors ?? {}).filter((name) => name in values)
      fields.forEach((name, index) => setError(name, { message }, { shouldFocus: index === 0 }))
      if (fields.length === 0) setError('root', { message })
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <div role="group" aria-label={t.modeLabel} className={styles.modes}>
        {MODES.map((value) => (
          <button
            key={value}
            type="button"
            className={styles.mode}
            aria-pressed={mode === value}
            disabled={isSubmitting}
            onClick={() => switchTo(value)}
          >
            {t[value].tab}
          </button>
        ))}
      </div>

      {registering && (
        <TextField
          label={t.fullName}
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
      )}
      <TextField
        type="email"
        label={t.email}
        autoComplete={registering ? 'email' : 'username'}
        autoCapitalize="none"
        spellCheck={false}
        placeholder={t.emailExample}
        data-autofocus
        error={errors.email?.message}
        {...register('email')}
      />
      <div className={styles.password}>
        <TextField
          label={t.password}
          type={visible ? 'text' : 'password'}
          autoComplete={registering ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          error={errors.password?.message}
          suffix={
            <IconButton
              icon={visible ? 'hide' : 'show'}
              label={visible ? t.hidePassword : t.showPassword}
              onClick={() => setVisible(!visible)}
            />
          }
          {...register('password')}
        />
        {registering && !errors.password && <PasswordProgress control={control} />}
      </div>

      <div role="alert">
        {errors.root && (
          <p className={styles.failure}>
            <Icon name="error" />
            {errors.root.message}
          </p>
        )}
      </div>
      <Button type="submit" variant="primary" loading={isSubmitting}>
        {isSubmitting ? t[mode].submitting : t[mode].submit}
      </Button>
    </form>
  )
}
