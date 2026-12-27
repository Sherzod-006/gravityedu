import { useEffect, useRef, useState } from 'react'
import { useOutletContext, useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Presence } from '../../../components/Presence.jsx'
import { Table } from '../../../components/Table.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDate } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { CARD_ROLES, hasRole } from '../../../lib/roles.js'
import { useTexts } from '../../../lib/texts.js'
import { useEndRole, useMembers } from '../api.js'
import { AssignRoleForm } from '../components/AssignRoleForm.jsx'
import { PersonLine } from '../components/PersonLine.jsx'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { useSchoolsTexts } from '../texts.js'
import styles from './MembersPage.module.css'

const SEARCH_DELAY_MS = 300

/** Yozish to‘xtagach qidiriladi, har harfga so‘rov ketmaydi. */
function useSettled(value) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}

function Members({ schoolId, group, search, canManage, onAdd, onEnd, onClearSearch }) {
  const texts = useSchoolsTexts()
  const t = texts.members
  const { roles: roleNames } = useTexts()
  const language = useLanguage()
  // Ochilgan sahifalar kursorlari: oxirgisi joriy sahifa.
  const [cursors, setCursors] = useState([undefined])
  const { data, error, isPending, isPlaceholderData, refetch } = useMembers(schoolId, { group, search, cursor: cursors.at(-1) })

  const empty = search
    ? { title: t.nothingFound, action: <Button onClick={onClearSearch}>{texts.clearSearch}</Button> }
    : {
        title: t[group].empty,
        description: canManage && t.emptyHint,
        action: canManage && (
          <Button variant="primary" onClick={onAdd}>
            {t[group].add}
          </Button>
        ),
      }

  return (
    <Table
      caption={t[group].title}
      loading={isPending || isPlaceholderData}
      rows={data?.items}
      error={!data && error && { message: error.message, onRetry: error.status !== 403 && refetch }}
      empty={empty}
      pagination={
        (cursors.length > 1 || data?.nextCursor) && {
          onPrevious: cursors.length > 1 ? () => setCursors(cursors.slice(0, -1)) : undefined,
          onNext: data?.nextCursor ? () => setCursors([...cursors, data.nextCursor]) : undefined,
        }
      }
      columns={[
        {
          key: 'person',
          header: t.person, render: (person) => (
            <PersonLine person={person} to={`/school/${schoolId}/people/${person.publicId}`}>
              {hasRole(person.roles.map(({ roleCode }) => roleCode), CARD_ROLES) && (
                <Presence present={person.present} />
              )}
            </PersonLine>
          ),
        },
        {
          key: 'roles',
          header: t.roles,
          render: ({ fullName, roles }) => (
            <span className={styles.roles}>
              {roles.map(({ id, roleCode, startsOn }) => (
                <span key={id} className={styles.role}>
                  <span>
                    <RoleBadges roles={[roleCode]} />
                    <span className={styles.since}>{t.since(formatDate(startsOn, language))}</span>
                  </span>
                  {canManage && roleCode !== 'SCHOOL_ADMIN' && (
                    <IconButton
                      icon="close"
                      label={t.end(roleNames[roleCode], fullName)}
                      onClick={() => onEnd({ id, fullName, role: roleNames[roleCode] })}
                    />
                  )}
                </span>
              ))}
            </span>
          ),
        },
      ]}
    />
  )
}

/** Maktab odamlari. `group`: `staff` yoki `students`. Rolni faqat administrator beradi va tugatadi. */
export function MembersPage({ group }) {
  const texts = useSchoolsTexts()
  const t = texts.members
  const toast = useToast()
  const { schoolId } = useParams()
  const canManage = useOutletContext().roles.includes('SCHOOL_ADMIN')
  const listRef = useRef(null)
  const [query, setQuery] = useState('')
  const search = useSettled(query.trim())
  const [adding, setAdding] = useState(false)
  const [ending, setEnding] = useState(null)
  const endRole = useEndRole(schoolId)

  const end = async () => {
    try {
      await endRole.mutateAsync(ending.id)
      toast({ type: 'success', message: t.ended })
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    setEnding(null)
    // Bosilgan tugma ro‘yxatdan ketdi, fokus yo‘qolmasin.
    setTimeout(() => listRef.current?.focus())
  }

  return (
    <>
      <PageHeader
        title={t[group].title}
        actions={
          canManage && (
            <Button variant="primary" onClick={() => setAdding(true)}>
              <Icon name="add" />
              {t[group].add}
            </Button>
          )
        }
      />
      <TextField
        type="search"
        className={styles.search}
        label={t.search}
        value={query}
        maxLength={100}
        onChange={(event) => setQuery(event.target.value)}
        suffix={<Icon name="search" className={styles.searchIcon} />}
      />
      <div ref={listRef} role="group" tabIndex={-1} aria-label={t[group].title} className={styles.list}>
        <Members
          key={search}
          {...{ schoolId, group, search, canManage }}
          onAdd={() => setAdding(true)}
          onEnd={setEnding}
          onClearSearch={() => setQuery('')}
        />
      </div>
      <Dialog open={adding} title={t[group].add} onClose={() => setAdding(false)}>
        {adding && (
          <AssignRoleForm
            schoolId={schoolId}
            group={group}
            onDone={() => setAdding(false)}
            onCancel={() => setAdding(false)}
          />
        )}
      </Dialog>
      <Dialog
        open={ending !== null}
        title={t.endTitle}
        onClose={() => setEnding(null)}
        actions={
          <>
            <Button data-autofocus onClick={() => setEnding(null)}>
              {t.cancel}
            </Button>
            <Button variant="danger" loading={endRole.isPending} onClick={end}>
              {t.endAction}
            </Button>
          </>
        }
      >
        {ending && <p>{t.endText(ending.role, ending.fullName)}</p>}
      </Dialog>
    </>
  )
}
