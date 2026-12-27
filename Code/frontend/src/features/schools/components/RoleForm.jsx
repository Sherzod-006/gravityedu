import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../../components/Button.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { SegmentedControl } from '../../../components/SegmentedControl.jsx'
import { isImplied, PERMISSIONS, SCOPED_PERMISSIONS } from '../../../lib/roles.js'
import { useTexts } from '../../../lib/texts.js'
import { useSaveRole } from '../api.js'
import { OUTSIDE_TREE, subordinatesOf } from '../role-tree.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './RoleForm.module.css'

const GRADES = Array.from({ length: 11 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
const NAME_ERRORS = ['ROLE_EXISTS', 'ROLE_NAME_REQUIRED']

/** `options`: `[{ value, label, checked, locked }]`. Qulflangan band ko‘rinadi, lekin o‘zgarmaydi. */
function Checks({ legend, hint, error, options, onToggle }) {
  const id = useId()
  return (
    <fieldset className={styles.checks} aria-describedby={error ? `${id}-error` : undefined}>
      <legend>{legend}</legend>
      {hint && <p className={styles.hint}>{hint}</p>}
      <div className={styles.options}>
        {options.map(({ value, label, checked, locked }) => (
          <label key={value} className={styles.option}>
            <input type="checkbox" checked={checked} disabled={locked} onChange={() => onToggle(value)} />
            {label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

const toggled = (list, value) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value])

/** Yangi rol yoki `role` ni tahrirlash. `own` — formani ochgan odamning rollari va huquqlari. */
export function RoleForm({ schoolId, role, roles, own, onDone, onCancel }) {
  const { roles: names } = useTexts()
  const { cancel, ...t } = useSchoolsTexts().access
  const save = useSaveRole(schoolId, role?.id)
  const custom = !role || role.code === 'CUSTOM'
  const homeroom = role?.code === 'HOMEROOM_TEACHER'
  const schema = useMemo(
    () =>
      z
        .object({
          name: custom ? z.string().trim().min(2, t.nameInvalid).regex(/\p{L}/u, t.nameInvalid) : z.string(),
          superiorIds: z.array(z.string()).min(1, t.superiorRequired),
          scope: z.enum(['all', 'grades']),
          gradeFrom: z.string(),
          gradeTo: z.string(),
          permissions: z.array(z.string()),
        })
        .refine(({ scope, gradeFrom, gradeTo }) => scope === 'all' || (gradeFrom && Number(gradeFrom) <= Number(gradeTo)), {
          path: ['gradeTo'],
          message: t.gradesInvalid,
        }),
    [t.nameInvalid, t.superiorRequired, t.gradesInvalid, custom],
  )
  const { register, handleSubmit, control, setValue, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: role?.name ?? '',
      superiorIds: role?.superiorIds ?? [],
      scope: role?.gradeFrom ? 'grades' : 'all',
      gradeFrom: String(role?.gradeFrom ?? ''),
      gradeTo: String(role?.gradeTo ?? ''),
      permissions: role?.permissions ?? [],
    },
  })
  const { errors, isSubmitting, isSubmitted } = formState
  const { superiorIds, scope, permissions } = useWatch({ control })
  const change = (field, value) => setValue(field, value, { shouldValidate: isSubmitted })

  const scoped = scope === 'grades' || homeroom
  const available = (permission) => !scoped || SCOPED_PERMISSIONS.includes(permission)
  const chosen = permissions.filter(available)

  const below = role ? subordinatesOf(roles, role.id) : new Set()
  const superiors = roles.filter(
    ({ id, code }) =>
      ![...OUTSIDE_TREE, 'HOMEROOM_TEACHER'].includes(code) && id !== role?.id && !below.has(id),
  )

  const submit = async ({ name, ...values }) => {
    const grades = values.scope === 'grades'
    try {
      await save.mutateAsync({
        name: custom ? name : null,
        superiorIds: values.superiorIds,
        gradeFrom: grades ? Number(values.gradeFrom) : null,
        gradeTo: grades ? Number(values.gradeTo) : null,
        permissions: PERMISSIONS.filter((item) => chosen.includes(item) || isImplied(item, chosen)),
      })
    } catch ({ code, message }) {
      const field = NAME_ERRORS.includes(code) ? 'name' : 'root'
      setError(field, { message }, { shouldFocus: field === 'name' })
      return
    }
    onDone()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      {custom && (
        <TextField
          {...register('name')}
          label={t.name}
          hint={t.nameHint}
          error={errors.name?.message}
          maxLength={60}
          autoComplete="off"
          data-autofocus
        />
      )}
      <Checks
        legend={t.superiors}
        hint={t.superiorsHint}
        error={errors.superiorIds?.message}
        options={superiors.map(({ id, code, name, editable }) => ({
          value: id,
          label: name ?? names[code],
          checked: superiorIds.includes(id),
          // O‘zidan yuqoridagi rolga bo‘ysundirib yoki undan ajratib bo‘lmaydi.
          locked: !editable && !own.roles.includes(name ?? code),
        }))}
        onToggle={(id) => change('superiorIds', toggled(superiorIds, id))}
      />
      {homeroom ? (
        <p className={styles.hint}>{t.homeroomScope}</p>
      ) : (
        <>
          <SegmentedControl
            label={t.scope}
            options={[
              { value: 'all', label: t.wholeSchool },
              { value: 'grades', label: t.someGrades },
            ]}
            value={scope}
            onChange={(value) => change('scope', value)}
          />
          {scope === 'grades' && (
            <div className={styles.grades}>
              <SelectField {...register('gradeFrom')} label={t.gradeFrom} options={GRADES} />
              <SelectField
                {...register('gradeTo')}
                label={t.gradeTo}
                options={GRADES}
                error={errors.gradeTo?.message}
              />
            </div>
          )}
        </>
      )}
      <Checks
        legend={t.permissions}
        hint={scoped ? t.scopedHint : undefined}
        options={PERMISSIONS.filter(available).map((permission) => {
          const implied = isImplied(permission, chosen)
          return {
            value: permission,
            label: t.permissionNames[permission],
            checked: implied || chosen.includes(permission),
            locked: implied || (!own.permissions.includes(permission) && !role?.permissions.includes(permission)),
          }
        })}
        onToggle={(permission) => change('permissions', toggled(permissions, permission))}
      />
      {errors.root && (
        <p role="alert" className={styles.error}>
          {errors.root.message}
        </p>
      )}
      <div className={styles.actions}>
        <Button onClick={onCancel}>{cancel}</Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {role ? t.save : t.add}
        </Button>
      </div>
    </form>
  )
}
