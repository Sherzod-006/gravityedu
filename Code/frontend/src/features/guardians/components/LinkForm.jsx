import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { useGuardiansTexts } from '../texts.js'
import styles from './guardians.module.css'

const digits = (value) => value.replace(/\s/g, '')

/**
 * Kimligi va ID raqami. Ikkala tomonda ham shu: ota-ona farzandini, farzand ota-onasini kiritadi.
 * `useLookup(id)` — ID egasini tekshiruvchi hook: `{ ready, error, content }`.
 */
export function LinkForm({ labels, useLookup, childId, onSubmit, onCancel }) {
  const { relationships, request, children } = useGuardiansTexts()
  const schema = useMemo(
    () =>
      z.object({
        relationship: z.string().min(1, request.relationshipRequired),
        publicId: z.string().transform(digits).pipe(z.string().regex(/^\d{8}$/, request.idInvalid)),
      }),
    [request],
  )
  const { register, handleSubmit, control, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { relationship: '', publicId: '' },
  })
  const { errors, isSubmitting } = formState
  const typed = digits(useWatch({ control, name: 'publicId' }))
  const lookup = useLookup(/^\d{8}$/.test(typed) ? typed : null, childId)

  const submit = async (values) => {
    // Egasi hali ko‘rinmagan ID yuborilmaydi.
    if (!lookup.ready) {
      setFocus('publicId')
      return
    }
    try {
      await onSubmit(values)
    } catch ({ message }) {
      setError('publicId', { message }, { shouldFocus: true })
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      <SelectField
        {...register('relationship')}
        label={labels.relationship}
        error={errors.relationship?.message}
        options={Object.entries(relationships).map(([value, label]) => ({ value, label }))}
        data-autofocus
      />
      <TextField
        {...register('publicId')}
        label={labels.id}
        hint={request.idHint}
        error={errors.publicId?.message ?? lookup.error}
        inputMode="numeric"
        autoComplete="off"
      />
      {lookup.content}
      <div className={styles.actions}>
        {onCancel && <Button onClick={onCancel}>{children.cancel}</Button>}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {labels.submit}
        </Button>
      </div>
    </form>
  )
}
