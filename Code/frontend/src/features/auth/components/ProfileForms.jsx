import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useChangeEmail, useChangePassword, useRename, useSaveDetails } from '../api.js'
import { DETAIL_FIELDS } from '../completeness.js'
import { createSchemas, todayValue } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import { InlineForm } from './InlineForm.jsx'
import { PasswordField } from './PasswordField.jsx'

// Har forma bitta qatorni tahrirlaydi. `onSaved` saqlangach, `onCancel` bekor qilinganda chaqiriladi.

/** `onSave` berilsa boshqa odamning (farzandning) ismi saqlanadi, xabarni ham o‘sha tomon beradi. */
export function NameForm({ fullName, onSave, onSaved, onCancel }) {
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
        await (onSave ?? rename.mutateAsync)(values)
      } catch ({ message }) {
        setError('fullName', { message })
        return
      }
      if (!onSave) toast({ type: 'success', message: t.renamed })
    }
    onSaved()
  }

  return (
    <InlineForm onSubmit={handleSubmit(save)} onCancel={onCancel} isSubmitting={isSubmitting}>
      <TextField
        label={t.fullName}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
    </InlineForm>
  )
}

export function EmailForm({ onSaved, onCancel }) {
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
    onSaved()
  }

  return (
    <InlineForm onSubmit={handleSubmit(save)} onCancel={onCancel} isSubmitting={isSubmitting}>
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

export function PasswordForm({ onSaved, onCancel }) {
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
    onSaved()
  }

  return (
    <InlineForm onSubmit={handleSubmit(save)} onCancel={onCancel} isSubmitting={isSubmitting}>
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
    </InlineForm>
  )
}

const INPUTS = {
  birthDate: { type: 'date', min: '1900-01-01', autoComplete: 'bday' },
  phone: { type: 'tel', autoComplete: 'tel' },
  district: { autoComplete: 'address-level2' },
  address: { autoComplete: 'street-address' },
}

/** Shaxsiy ma’lumotlardan bittasi. Bo‘sh saqlansa qiymat tozalanadi. */
export function DetailForm({ field, user, onSave, onSaved, onCancel }) {
  const t = useAuthTexts()
  const { regions } = useTexts()
  const save = useSaveDetails()
  const schema = useMemo(() => createSchemas(t.errors).details.pick({ [field]: true }), [t, field])
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { [field]: user[field] ?? '' },
  })
  const { errors, isSubmitting } = formState

  useEffect(() => setFocus(field), [setFocus, field])

  const submit = async (values) => {
    // Server hamma maydonni birga almashtiradi: qolganlari o‘z qiymatida yuboriladi.
    const details = Object.fromEntries(DETAIL_FIELDS.map((key) => [key, user[key]]))
    try {
      await (onSave ?? save.mutateAsync)({ ...details, ...values })
    } catch ({ message }) {
      setError(field, { message }, { shouldFocus: true })
      return
    }
    onSaved()
  }

  const props = { label: t[field], error: errors[field]?.message, ...register(field) }
  return (
    <InlineForm onSubmit={handleSubmit(submit)} onCancel={onCancel} isSubmitting={isSubmitting}>
      {field === 'region' ? (
        <SelectField
          {...props}
          options={Object.entries(regions).map(([value, label]) => ({ value, label }))}
        />
      ) : (
        <TextField
          {...props}
          {...INPUTS[field]}
          hint={field === 'phone' ? t.phoneHint : undefined}
          max={field === 'birthDate' ? todayValue() : undefined}
        />
      )}
    </InlineForm>
  )
}
