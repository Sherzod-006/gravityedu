import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { Card } from '../../../components/Card.jsx'
import { SelectField, TextField } from '../../../components/Field.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDate } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { useSaveDetails, useSession } from '../api.js'
import { profilePercent } from '../reminder.js'
import { createSchemas, todayValue } from '../schema.js'
import { useAuthTexts } from '../texts.js'
import { useInlineEdit } from '../use-inline-edit.js'
import styles from './DetailsCard.module.css'
import { InlineForm } from './InlineForm.jsx'
import { ProfileProgress } from './ProfileProgress.jsx'

const FIELDS = ['birthDate', 'phone', 'region', 'district', 'address']

/** +998901234567 → +998 90 123 45 67. Boshqa davlat raqami o‘zicha qoladi. */
const formatPhone = (phone) =>
  phone.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')

function DetailsForm({ user, onDone }) {
  const t = useAuthTexts()
  const toast = useToast()
  const save = useSaveDetails()
  const schema = useMemo(() => createSchemas(t.errors).details, [t])
  const { register, handleSubmit, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(FIELDS.map((field) => [field, user[field] ?? ''])),
  })
  const { errors, isSubmitting } = formState

  useEffect(() => setFocus('birthDate'), [setFocus])

  const submit = async (values) => {
    try {
      await save.mutateAsync(values)
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    toast({ type: 'success', message: t.detailsSaved })
    onDone()
  }

  return (
    <InlineForm onSubmit={handleSubmit(submit)} onCancel={onDone} isSubmitting={isSubmitting}>
      <TextField
        type="date"
        label={t.birthDate}
        min="1900-01-01"
        max={todayValue()}
        autoComplete="bday"
        error={errors.birthDate?.message}
        {...register('birthDate')}
      />
      <TextField
        type="tel"
        label={t.phone}
        hint={t.phoneHint}
        autoComplete="tel"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <SelectField
        label={t.region}
        options={Object.entries(t.regions).map(([value, label]) => ({ value, label }))}
        {...register('region')}
      />
      <TextField
        label={t.district}
        autoComplete="address-level2"
        error={errors.district?.message}
        {...register('district')}
      />
      <TextField
        label={t.address}
        autoComplete="street-address"
        error={errors.address?.message}
        {...register('address')}
      />
    </InlineForm>
  )
}

/** Shaxsiy ma’lumotlar. Eslatmadan kelinganda, to‘lmagan maydon bo‘lsa, forma ochiq turadi. */
export function DetailsCard() {
  const t = useAuthTexts()
  const language = useLanguage()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { user } = useSession().data
  const { editing, triggerRef, start, finish } = useInlineEdit(
    Boolean(state?.fillProfile) && FIELDS.some((field) => !user[field]),
  )
  const close = () => {
    finish()
    // Sahifa yangilansa forma o‘zi qayta ochilmasin.
    if (state?.fillProfile) navigate('.', { replace: true, state: null, preventScrollReset: true })
  }
  const shown = {
    ...user,
    birthDate: user.birthDate && formatDate(user.birthDate, language),
    phone: user.phone && formatPhone(user.phone),
    region: user.region && (t.regions[user.region] ?? user.region),
  }

  return (
    <Card>
      <div className={styles.header}>
        <h2>{t.details}</h2>
        {!editing && (
          <IconButton ref={triggerRef} icon="edit" label={t.editDetails} onClick={start} />
        )}
      </div>
      {profilePercent(user) < 100 && <ProfileProgress user={user} />}
      {editing ? (
        <div className={styles.form}>
          <DetailsForm user={user} onDone={close} />
        </div>
      ) : (
        <dl className={styles.list}>
          {FIELDS.map((field) => (
            <div key={field}>
              <dt>{t[field]}</dt>
              <dd className={shown[field] ? undefined : styles.missing}>{shown[field] || t.missing}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  )
}
