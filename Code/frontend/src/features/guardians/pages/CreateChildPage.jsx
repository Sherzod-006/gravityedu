import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { Card } from '../../../components/Card.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useCreateChild } from '../api.js'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

const dayValue = (date) => date.toLocaleDateString('en-CA')

/** 16 yoshga to‘lmaganlarning eng erta tug‘ilgan kuni. Yakuniy tekshiruv serverda. */
function earliestBirthDate() {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 16)
  date.setDate(date.getDate() + 1)
  return dayValue(date)
}

/** Telefoni yo‘q farzandga profil. */
export function CreateChildPage() {
  const { create: t, request, relationships } = useGuardiansTexts()
  const toast = useToast()
  const navigate = useNavigate()
  const create = useCreateChild()
  const schema = useMemo(
    () =>
      z.object({
        relationship: z.string().min(1, request.relationshipRequired),
        fullName: z.string().trim().min(1, t.fullNameRequired).max(200, t.fullNameRequired),
        birthDate: z
          .string()
          .refine((day) => day >= earliestBirthDate() && day <= dayValue(new Date()), t.birthDateInvalid),
      }),
    [t, request],
  )
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { relationship: '', fullName: '', birthDate: '' },
  })
  const { errors, isSubmitting } = formState

  const submit = async (values) => {
    try {
      const { id } = await create.mutateAsync(values)
      toast({ type: 'success', message: t.created })
      navigate(`/children/${id}`)
    } catch ({ code, message }) {
      setError(code === 'CHILD_TOO_OLD' ? 'birthDate' : 'fullName', { message }, { shouldFocus: true })
    }
  }

  return (
    <>
      <PageHeader title={t.title} description={t.lead} />
      <Card className={styles.formCard}>
        <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
          <SelectField
            {...register('relationship')}
            label={request.relationship}
            error={errors.relationship?.message}
            options={Object.entries(relationships).map(([value, label]) => ({ value, label }))}
          />
          <TextField
            {...register('fullName')}
            label={t.fullName}
            error={errors.fullName?.message}
            autoComplete="off"
          />
          <TextField
            {...register('birthDate')}
            type="date"
            label={t.birthDate}
            error={errors.birthDate?.message}
            min={earliestBirthDate()}
            max={dayValue(new Date())}
          />
          <div className={styles.actions}>
            <Button type="submit" variant="primary" loading={isSubmitting}>
              {t.submit}
            </Button>
          </div>
        </form>
      </Card>
    </>
  )
}
