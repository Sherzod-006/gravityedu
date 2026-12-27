import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useTexts } from '../../../lib/texts.js'
import { useSaveClass, useTeachers } from '../api.js'
import { useAcademicsTexts } from '../texts.js'
import styles from './academics.module.css'

/** Server xatosi qaysi maydonga tegishli. */
const FIELD_OF = { CLASS_EXISTS: 'name', NOT_A_TEACHER: 'homeroomMembershipId' }

function Form({ schoolId, group, grades, teachers, onDone, onCancel }) {
  const texts = useAcademicsTexts()
  const t = texts.form
  const save = useSaveClass(schoolId, group?.id)
  const schema = useMemo(
    () =>
      z.object({
        grade: z.string().min(1, t.gradeRequired).transform(Number),
        name: z.string().trim().toUpperCase().regex(/^\p{L}[\p{L}\p{N}‘’' -]{0,9}$/u, t.nameInvalid),
        capacity: z
          .string()
          .trim()
          .regex(/^([1-9]\d?|100)$/, t.capacityInvalid)
          .transform(Number),
        homeroomMembershipId: z.string().transform((value) => value || null),
      }),
    [t],
  )
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      grade: String(group?.grade ?? ''),
      name: group?.name ?? '',
      capacity: String(group?.capacity ?? ''),
      homeroomMembershipId: group?.homeroom?.membershipId ?? '',
    },
  })
  const { errors, isSubmitting } = formState

  const submit = async (values) => {
    let saved
    try {
      saved = await save.mutateAsync(values)
    } catch ({ code, message }) {
      setError(FIELD_OF[code] ?? 'root', { message }, { shouldFocus: code in FIELD_OF })
      return
    }
    onDone(saved)
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      <SelectField
        {...register('grade')}
        label={t.grade}
        options={[...new Set([...grades, ...(group ? [group.grade] : [])])]
          .toSorted((a, b) => a - b)
          .map((grade) => ({ value: String(grade), label: String(grade) }))}
        error={errors.grade?.message}
        data-autofocus
      />
      <TextField
        {...register('name')}
        label={t.name}
        hint={t.nameHint}
        error={errors.name?.message}
        maxLength={10}
        autoComplete="off"
      />
      <TextField
        {...register('capacity')}
        label={t.capacity}
        error={errors.capacity?.message}
        inputMode="numeric"
        maxLength={3}
        autoComplete="off"
      />
      <SelectField
        {...register('homeroomMembershipId')}
        label={texts.homeroom}
        optional
        hint={teachers.length === 0 ? t.noTeachers : undefined}
        placeholder={t.later}
        options={teachers.map(({ membershipId, fullName, publicId }) => ({
          value: membershipId,
          // Ismi bir xil o‘qituvchilar ID bilan ajraladi.
          label: `${fullName} (${publicId.slice(0, 4)} ${publicId.slice(4)})`,
        }))}
        error={errors.homeroomMembershipId?.message}
      />
      {errors.root && (
        <p role="alert" className={styles.error}>
          {errors.root.message}
        </p>
      )}
      <div className={styles.actions}>
        <Button onClick={onCancel}>{texts.cancel}</Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {group ? t.save : t.create}
        </Button>
      </div>
    </form>
  )
}

/** Yangi sinf yoki `group` ni tahrirlash. `grades` — ruxsat etilgan darajalar. O‘qituvchilar kelgach ochiladi: tanlangan rahbar yo‘qolmasin. */
export function ClassForm(props) {
  const { common } = useTexts()
  const { data, error, refetch } = useTeachers(props.schoolId)
  if (data) return <Form {...props} teachers={data.items} />
  if (!error) return <StateView type="loading" />
  return (
    <StateView
      type="error"
      title={error.message}
      action={<Button onClick={() => refetch()}>{common.retry}</Button>}
    />
  )
}
