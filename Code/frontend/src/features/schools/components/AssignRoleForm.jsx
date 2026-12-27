import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { Spinner } from '../../../components/Spinner.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useAssignRole, usePerson } from '../api.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './AssignRoleForm.module.css'
import { PersonLine } from './PersonLine.jsx'
import { RoleBadges } from './RoleBadges.jsx'

// Administrator rolini platforma beradi, ota-ona esa farzandi orqali qo‘shiladi.
const STAFF_ROLES = ['TEACHER', 'ACADEMIC_MANAGER', 'DIRECTOR', 'ACCOUNTANT', 'ADMISSION_OFFICER']

const digits = (value) => value.replace(/\s/g, '')

/** ID kiritilishi bilan egasi ko‘rsatiladi: rol boshqa odamga berilib qolmasin. */
export function AssignRoleForm({ schoolId, group, onDone, onCancel }) {
  const { roles } = useTexts()
  const t = useSchoolsTexts().members
  const toast = useToast()
  const assign = useAssignRole(schoolId)
  const schema = useMemo(
    () =>
      z.object({
        publicId: z.string().transform(digits).pipe(z.string().regex(/^\d{8}$/, t.idInvalid)),
        roleCode: z.string().min(1, t.roleRequired),
      }),
    [t],
  )
  const { register, handleSubmit, control, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { publicId: '', roleCode: group === 'students' ? 'STUDENT' : '' },
  })
  const { errors, isSubmitting } = formState
  const typed = digits(useWatch({ control, name: 'publicId' }))
  const person = usePerson(schoolId, /^\d{8}$/.test(typed) ? typed : null)
  const held = person.data?.roles.map(({ roleCode }) => roleCode) ?? []

  const submit = async (values) => {
    // Egasi hali ko‘rinmagan ID ga rol berilmaydi.
    if (!person.data) {
      setFocus('publicId')
      if (person.error?.status !== 404) person.refetch()
      return
    }
    try {
      const { fullName } = await assign.mutateAsync(values)
      toast({ type: 'success', message: t.assigned(fullName) })
    } catch ({ message }) {
      setError('publicId', { message }, { shouldFocus: true })
      return
    }
    onDone()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      <TextField
        {...register('publicId')}
        label={t.id}
        hint={t.idHint}
        error={errors.publicId?.message ?? person.error?.message}
        inputMode="numeric"
        autoComplete="off"
        data-autofocus
      />
      <div role="status">
        {person.isFetching && !person.data && <Spinner />}
        {person.data && (
          <div className={styles.found}>
            <PersonLine person={person.data}>
              {held.length > 0 ? <RoleBadges roles={held} /> : <span>{t.noRoles}</span>}
            </PersonLine>
          </div>
        )}
      </div>
      {group === 'staff' && (
        <SelectField
          {...register('roleCode')}
          label={t.role}
          error={errors.roleCode?.message}
          options={STAFF_ROLES.filter((role) => !held.includes(role)).map((role) => ({
            value: role,
            label: roles[role],
          }))}
        />
      )}
      <div className={styles.actions}>
        <Button onClick={onCancel}>{t.cancel}</Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {t[group].add}
        </Button>
      </div>
    </form>
  )
}
