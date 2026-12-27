import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { Spinner } from '../../../components/Spinner.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useAssignRole, usePerson, useSchoolRoles } from '../api.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './AssignRoleForm.module.css'
import { PersonLine } from './PersonLine.jsx'
import { RoleBadges } from './RoleBadges.jsx'

const digits = (value) => value.replace(/\s/g, '')

/** ID kiritilishi bilan egasi ko‘rsatiladi: rol boshqa odamga berilib qolmasin. `roleId` — oldindan tanlangan rol. */
export function AssignRoleForm({ schoolId, group, roleId = '', onDone, onCancel }) {
  const { roles: names } = useTexts()
  const isStaff = group === 'staff'
  const t = useSchoolsTexts().members
  const toast = useToast()
  const assign = useAssignRole(schoolId)
  const roles = useSchoolRoles(schoolId, isStaff)
  const schema = useMemo(
    () =>
      z.object({
        publicId: z.string().transform(digits).pipe(z.string().regex(/^\d{8}$/, t.idInvalid)),
        roleId: isStaff ? z.string().min(1, t.roleRequired) : z.string(),
      }),
    [t, isStaff],
  )
  const { register, handleSubmit, control, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { publicId: '', roleId },
  })
  const { errors, isSubmitting } = formState
  const typed = digits(useWatch({ control, name: 'publicId' }))
  const person = usePerson(schoolId, /^\d{8}$/.test(typed) ? typed : null)
  const held = person.data?.roles ?? []
  const options = (roles.data?.items ?? [])
    .filter((role) => role.assignable && role.code !== 'STUDENT' && !held.some((item) => item.roleId === role.id))
    .map(({ id, code, name }) => ({ value: id, label: name ?? names[code] }))

  const submit = async ({ publicId, roleId: chosen }) => {
    // Egasi hali ko‘rinmagan ID ga rol berilmaydi.
    if (!person.data) {
      setFocus('publicId')
      if (person.error?.status !== 404) person.refetch()
      return
    }
    try {
      const { fullName } = await assign.mutateAsync(isStaff ? { publicId, roleId: chosen } : { publicId, roleCode: 'STUDENT' })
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
              {held.length > 0 ? <RoleBadges roles={held.map(({ name, roleCode }) => name ?? roleCode)} /> : <span>{t.noRoles}</span>}
            </PersonLine>
          </div>
        )}
      </div>
      {isStaff && (roles.data || roles.error) && (
        <SelectField
          {...register('roleId')}
          label={t.role}
          error={errors.roleId?.message ?? roles.error?.message}
          options={options}
        />
      )}
      {isStaff && roles.isPending && <Spinner />}
      <div className={styles.actions}>
        <Button onClick={onCancel}>{t.cancel}</Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {t[group].add}
        </Button>
      </div>
    </form>
  )
}
