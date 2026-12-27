import { useState } from 'react'
import { Button } from '../../../components/Button.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { useTexts } from '../../../lib/texts.js'
import { useSettled } from '../../../lib/use-settled.js'
import { useCandidates, useEnroll } from '../api.js'
import { useAcademicsTexts } from '../texts.js'
import styles from './academics.module.css'

/** Bir nechta o‘quvchi birdan qo‘shiladi. Tanlov qidiruv o‘zgarganda ham saqlanadi. */
export function AddStudents({ schoolId, group, PersonLine, onDone, onCancel }) {
  const texts = useAcademicsTexts()
  const t = texts.add
  const { common } = useTexts()
  const [query, setQuery] = useState('')
  const search = useSettled(query.trim())
  const [selected, setSelected] = useState([])
  const [message, setMessage] = useState(null)
  // Server sig‘im to‘lganini aytgach shu tanlov uchun alohida tasdiq so‘raladi.
  const [full, setFull] = useState(false)
  const enroll = useEnroll(schoolId, group.id)
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useCandidates(schoolId, group.id, search)
  const items = data?.pages.flatMap((page) => page.items) ?? []

  const toggle = (id) => {
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
    setMessage(null)
    setFull(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (enroll.isPending) return
    if (selected.length === 0) {
      setMessage(t.required)
      return
    }
    try {
      const { addedCount } = await enroll.mutateAsync({ studentIds: selected, ...(full && { overCapacity: true }) })
      onDone(addedCount)
    } catch (failure) {
      if (failure.code === 'CLASS_FULL') setFull(true)
      else setMessage(failure.message)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <TextField
        type="search"
        label={t.search}
        hint={t.hint}
        value={query}
        maxLength={100}
        onChange={(event) => setQuery(event.target.value)}
        suffix={<Icon name="search" className={styles.searchIcon} />}
        data-autofocus
      />
      {!data && !error && <StateView type="loading" />}
      {!data && error && (
        <StateView
          type="error"
          title={error.message}
          action={<Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data && items.length === 0 && <StateView type="empty" title={search ? t.nothingFound : t.empty} />}
      {items.length > 0 && (
        <fieldset className={styles.candidates}>
          <legend className="visually-hidden">{t.list}</legend>
          {items.map((person) => (
            <label key={person.id} className={styles.candidate}>
              <input type="checkbox" checked={selected.includes(person.id)} onChange={() => toggle(person.id)} />
              <PersonLine person={person}>
                {person.className && <span className={styles.muted}>{t.from(person.className)}</span>}
              </PersonLine>
            </label>
          ))}
          {hasNextPage && (
            <Button loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
              {t.more}
            </Button>
          )}
        </fieldset>
      )}
      <div role="status" className={styles.notes}>
        {selected.length > 0 && <p>{t.selected(selected.length)}</p>}
        {full && (
          <Status tone="warning">
            {t.fullText(Math.max(0, group.capacity - group.studentCount), selected.length)}
          </Status>
        )}
      </div>
      {message && (
        <p role="alert" className={styles.error}>
          {message}
        </p>
      )}
      <div className={styles.actions}>
        <Button onClick={onCancel}>{texts.cancel}</Button>
        <Button type="submit" variant="primary" loading={enroll.isPending}>
          {full ? t.submitOver : t.submit}
        </Button>
      </div>
    </form>
  )
}
