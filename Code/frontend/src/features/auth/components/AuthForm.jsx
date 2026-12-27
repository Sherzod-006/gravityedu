import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { Button } from '../../../components/Button.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { cx } from '../../../lib/cx.js'
import { formatPhone, phoneDigits } from '../phone.js'
import { PASSWORD_MIN, schemas } from '../schema.js'
import { authTexts as t } from '../texts.js'
import styles from './AuthForm.module.css'

const MODES = ['login', 'register']

function PhoneField({ control }) {
  const { field, fieldState } = useController({ name: 'phone', control })
  const complete = phoneDigits(field.value).length === 9

  return (
    <TextField
      {...field}
      type="tel"
      label={t.phone}
      prefix="+998"
      suffix={complete && <Icon name="success" className={styles.valid} />}
      autoComplete="tel"
      placeholder="90 123 45 67"
      data-autofocus
      error={fieldState.error?.message}
      onChange={({ target }) => {
        // O‘rtasini tahrirlaganda kursor sakramasligi uchun faqat oxirida yozilganda ajratiladi.
        const atEnd = target.selectionStart === target.value.length
        field.onChange(atEnd ? formatPhone(target.value) : target.value)
      }}
      onBlur={() => {
        const formatted = formatPhone(field.value)
        if (formatted !== field.value) field.onChange(formatted)
        field.onBlur()
      }}
    />
  )
}

function PasswordProgress({ control }) {
  const left = PASSWORD_MIN - useWatch({ control, name: 'password' }).length
  const enough = left <= 0
  return (
    <p className={cx(styles.progress, enough && styles.valid)}>
      <Icon name={enough ? 'success' : 'info'} />
      {enough ? t.passwordEnough : t.passwordLeft(left)}
    </p>
  )
}

export function AuthForm() {
  const [mode, setMode] = useState('login')
  const [visible, setVisible] = useState(false)
  const [checked, setChecked] = useState(false)
  const { register, control, handleSubmit, clearErrors, formState } = useForm({
    resolver: zodResolver(schemas[mode]),
    defaultValues: { fullName: '', phone: '', password: '' },
  })
  const { errors } = formState
  const registering = mode === 'register'

  const switchTo = (next) => {
    setMode(next)
    setChecked(false)
    clearErrors()
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(() => setChecked(true))}
      onChange={() => setChecked(false)}
      noValidate
    >
      <div role="group" aria-label={t.modeLabel} className={styles.modes}>
        {MODES.map((value) => (
          <button
            key={value}
            type="button"
            className={styles.mode}
            aria-pressed={mode === value}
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
      <PhoneField control={control} />
      <div className={styles.password}>
        <TextField
          label={t.password}
          type={visible ? 'text' : 'password'}
          autoComplete={registering ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          error={errors.password?.message}
          suffix={
            <button
              type="button"
              className={styles.reveal}
              aria-label={visible ? t.hidePassword : t.showPassword}
              onClick={() => setVisible(!visible)}
            >
              {visible ? t.hide : t.show}
            </button>
          }
          {...register('password')}
        />
        {registering && !errors.password && <PasswordProgress control={control} />}
      </div>

      <Button type="submit" variant="primary">
        {t[mode].submit}
      </Button>
      <div role="status">{checked && <p className={styles.notice}>{t.notReady}</p>}</div>
    </form>
  )
}
