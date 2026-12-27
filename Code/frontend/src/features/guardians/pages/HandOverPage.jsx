import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useChildren, useHandOver } from '../api.js'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

function HandOverForm({ items, PasswordField }) {
  const t = useGuardiansTexts().handOver
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const handOver = useHandOver()
  const schema = useMemo(
    () =>
      z.object({
        id: z.string().min(1, t.childRequired),
        email: z.string().trim().pipe(z.email(t.emailInvalid)),
        password: z.string().min(8, t.passwordInvalid).max(128, t.passwordInvalid),
      }),
    [t],
  )
  const chosen = items.length === 1 ? items[0].id : params.get('child')
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { id: items.some(({ id }) => id === chosen) ? chosen : '', email: '', password: '' },
  })
  const { errors, isSubmitting } = formState

  const submit = async (values) => {
    try {
      await handOver.mutateAsync(values)
    } catch ({ code, message }) {
      setError(code === 'CHILD_HAS_ACCOUNT' ? 'id' : 'email', { message }, { shouldFocus: true })
      return
    }
    toast({ type: 'success', message: t.done })
    navigate(`/children/${values.id}`)
  }

  return (
    <Card className={styles.formCard}>
      <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
        <SelectField
          {...register('id')}
          label={t.child}
          error={errors.id?.message}
          options={items.map(({ id, child }) => ({ value: id, label: child.fullName }))}
        />
        <TextField
          {...register('email')}
          type="email"
          label={t.email}
          error={errors.email?.message}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <PasswordField
          {...register('password')}
          label={t.password}
          hint={t.passwordHint}
          error={errors.password?.message}
          autoComplete="new-password"
        />
        <div className={styles.actions}>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {t.submit}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** Hisobi yo‘q farzandga email va parol ochish. `PasswordField` — kirish modulidan. */
export function HandOverPage({ PasswordField }) {
  const { handOver: t, create } = useGuardiansTexts()
  const { common } = useTexts()
  const { data, error, refetch } = useChildren()
  const items = data?.items.filter(({ child }) => child && !child.hasAccount)

  let content = <StateView type="loading" />
  if (items?.length) content = <HandOverForm items={items} PasswordField={PasswordField} />
  else if (items) {
    content = (
      <StateView
        type="empty"
        title={t.empty}
        description={t.emptyHint}
        action={<Button to="/help/services/child">{create.title}</Button>}
      />
    )
  } else if (error) {
    content = (
      <StateView
        type="error"
        title={error.message}
        action={<Button onClick={() => refetch()}>{common.retry}</Button>}
      />
    )
  }
  return (
    <>
      <PageHeader title={t.title} description={t.lead} />
      {content}
    </>
  )
}
