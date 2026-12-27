import { useEffect, useState } from 'react'
import { useOutletContext, useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { TextField } from '../../../components/Field.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { Status } from '../../../components/Status.jsx'
import { Table } from '../../../components/Table.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useEndSchoolLink, useSchoolLinks } from '../api.js'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'
import { PersonName } from '../components/PersonName.jsx'
import styles from '../components/guardians.module.css'
import { useGuardiansTexts } from '../texts.js'

const SEARCH_DELAY_MS = 300
const TONES = { PENDING: 'info', ACTIVE: 'success', REJECTED: 'error' }

function LinkStatus({ link }) {
  const { school: t, statuses } = useGuardiansTexts()
  return (
    <span className={styles.linkStatus}>
      <Status tone={TONES[link.status]}>{statuses[link.status]}</Status>
      {link.addedByStudent && <span className={styles.muted}>{t.addedByStudent}</span>}
      {link.rejectionReason && (
        <span className={styles.reason}>
          {t.reason}: {link.rejectionReason}
        </span>
      )}
      {link.reasonHidden && <span className={styles.muted}>{t.reasonHidden}</span>}
    </span>
  )
}

function Links({ schoolId, search, onEnd, onClearSearch }) {
  const { school: t, relationships } = useGuardiansTexts()
  // Ochilgan sahifalar kursorlari: oxirgisi joriy sahifa.
  const [cursors, setCursors] = useState([undefined])
  const { data, error, isPending, isPlaceholderData, refetch } = useSchoolLinks(schoolId, {
    search,
    cursor: cursors.at(-1),
  })
  return (
    <Table
      caption={t.title}
      loading={isPending || isPlaceholderData}
      rows={data?.items}
      error={!data && error && { message: error.message, onRetry: error.status !== 403 && refetch }}
      empty={
        search
          ? { title: t.nothingFound, action: <Button onClick={onClearSearch}>{t.clearSearch}</Button> }
          : { title: t.empty, description: t.emptyHint }
      }
      pagination={
        (cursors.length > 1 || data?.nextCursor) && {
          onPrevious: cursors.length > 1 ? () => setCursors(cursors.slice(0, -1)) : undefined,
          onNext: data?.nextCursor ? () => setCursors([...cursors, data.nextCursor]) : undefined,
        }
      }
      columns={[
        { key: 'student', header: t.student, render: ({ student }) => <PersonName {...student} /> },
        {
          key: 'guardian',
          header: t.guardian,
          render: ({ guardian, relationship }) => (
            <PersonName {...guardian}>
              <span className={styles.muted}>{relationships[relationship]}</span>
            </PersonName>
          ),
        },
        { key: 'status', header: t.status, render: (link) => <LinkStatus link={link} /> },
        ...(onEnd
          ? [
              {
                key: 'action',
                header: t.action,
                render: (link) => {
                  const label = link.status === 'REJECTED' ? t.reopenLabel : t.endLabel
                  return (
                    <IconButton
                      icon="close"
                      label={label(link.student.fullName, link.guardian.fullName)}
                      onClick={() => onEnd(link)}
                    />
                  )
                },
              },
            ]
          : []),
      ]}
    />
  )
}

/** Maktabdagi ota-onalar. Hamma xodim ko‘radi, bog‘lanishni administrator uzadi. */
export function SchoolGuardiansPage() {
  const { school: t, children } = useGuardiansTexts()
  const toast = useToast()
  const { schoolId } = useParams()
  const canManage = useOutletContext().roles.includes('SCHOOL_ADMIN')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [ending, setEnding] = useState(null)
  const end = useEndSchoolLink(schoolId)
  const rejected = ending?.status === 'REJECTED'

  // Yozish to‘xtagach qidiriladi, har harfga so‘rov ketmaydi.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const confirm = async () => {
    try {
      await end.mutateAsync(ending.id)
      toast({ type: 'success', message: rejected ? t.reopened : children.ended })
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    setEnding(null)
    setTimeout(() => document.getElementById('main')?.focus())
  }

  return (
    <>
      <PageHeader title={t.title} />
      <TextField
        type="search"
        className={styles.search}
        label={t.search}
        value={query}
        maxLength={100}
        onChange={(event) => setQuery(event.target.value)}
        suffix={<Icon name="search" className={styles.searchIcon} />}
      />
      <Links
        key={search}
        schoolId={schoolId}
        search={search}
        onEnd={canManage ? setEnding : undefined}
        onClearSearch={() => setQuery('')}
      />
      <ConfirmDialog
        title={rejected ? t.reopenTitle : children.endTitle}
        text={
          ending &&
          (rejected
            ? t.reopenText(ending.guardian.fullName)
            : t.endText(ending.student.fullName, ending.guardian.fullName))
        }
        action={rejected ? t.reopen : children.end}
        loading={end.isPending}
        onConfirm={confirm}
        onClose={() => setEnding(null)}
      />
    </>
  )
}
