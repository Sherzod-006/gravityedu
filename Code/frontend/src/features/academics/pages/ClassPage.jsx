import { useRef, useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { Table } from '../../../components/Table.jsx'
import { useToast } from '../../../components/toast-context.js'
import { formatDate } from '../../../lib/format.js'
import { useLanguage } from '../../../lib/i18n.js'
import { hasRole, LEADER_ROLES, MANAGER_ROLES } from '../../../lib/roles.js'
import { useTexts } from '../../../lib/texts.js'
import { useClassGroup, useDeleteClass, useWithdraw } from '../api.js'
import { AddStudents } from '../components/AddStudents.jsx'
import { ClassForm } from '../components/ClassForm.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'
import { Occupancy } from '../components/Occupancy.jsx'
import styles from '../components/academics.module.css'
import { classLabel, useAcademicsTexts } from '../texts.js'

/** Bitta sinf: rahbari, to‘lganligi va o‘quvchilari. `PersonLine` — shaxs ko‘rinishi, boshqa moduldan. */
export function ClassPage({ PersonLine }) {
  const t = useAcademicsTexts()
  const { common } = useTexts()
  const language = useLanguage()
  const toast = useToast()
  const navigate = useNavigate()
  const { schoolId, classId } = useParams()
  const { roles } = useOutletContext()
  const canManage = hasRole(roles, LEADER_ROLES)
  const canOpenPeople = hasRole(roles, MANAGER_ROLES)
  const { data: group, error, refetch } = useClassGroup(schoolId, classId)
  const remove = useDeleteClass(schoolId, classId)
  const withdraw = useWithdraw(schoolId, classId)
  const listRef = useRef(null)
  /** `edit`, `add` yoki `remove`. */
  const [open, setOpen] = useState(null)
  const [leaving, setLeaving] = useState(null)
  const close = () => setOpen(null)
  const list = `/school/${schoolId}/class-groups`

  if (!group) {
    return (
      <>
        <PageHeader title={t.title} />
        {error ? (
          <StateView
            type="error"
            title={error.status === 404 || error.status === 400 ? t.notFound : error.message}
            action={
              error.status >= 400 && error.status < 500 ? (
                <Button to={list}>{t.toList}</Button>
              ) : (
                <Button onClick={() => refetch()}>{common.retry}</Button>
              )
            }
          />
        ) : (
          <StateView type="loading" />
        )}
      </>
    )
  }

  const label = classLabel(group)
  const personLink = ({ publicId }) => (canOpenPeople ? `/school/${schoolId}/people/${publicId}` : undefined)
  const add = canManage && (
    <Button variant="primary" onClick={() => setOpen('add')}>
      <Icon name="add" />
      {t.add.title}
    </Button>
  )

  const confirmRemove = async () => {
    try {
      await remove.mutateAsync()
      toast({ type: 'success', message: t.remove.done(label) })
      navigate(list, { replace: true })
    } catch ({ message }) {
      close()
      toast({ type: 'error', message })
    }
  }
  const confirmWithdraw = async () => {
    try {
      await withdraw.mutateAsync(leaving.id)
      toast({ type: 'success', message: t.students.withdrawn })
    } catch ({ message }) {
      toast({ type: 'error', message })
      return
    }
    setLeaving(null)
    // Bosilgan tugma ro‘yxatdan ketdi, fokus yo‘qolmasin.
    setTimeout(() => listRef.current?.focus())
  }

  return (
    <>
      <PageHeader
        title={t.className(label)}
        actions={
          <>
            <Button to={list}>{t.toList}</Button>
            {canManage && <IconButton icon="edit" label={t.form.edit} onClick={() => setOpen('edit')} />}
            {canManage && group.studentCount === 0 && (
              <IconButton icon="remove" label={t.remove.action} onClick={() => setOpen('remove')} />
            )}
            {group.studentCount > 0 && add}
          </>
        }
      />
      <div className={styles.summary}>
        <Occupancy group={group} />
        <div>
          {group.homeroom ? (
            <>
              <p className={styles.muted}>{t.homeroom}</p>
              <PersonLine person={group.homeroom} to={personLink(group.homeroom)} />
            </>
          ) : (
            <Status tone="warning">{t.noHomeroom}</Status>
          )}
        </div>
      </div>
      <div ref={listRef} role="group" tabIndex={-1} className={styles.section} aria-label={t.students.title}>
        <h2>{t.students.title}</h2>
        <Table
          caption={t.students.title}
          rows={group.students}
          empty={{ title: t.students.empty, description: canManage && t.students.emptyHint, action: add }}
          columns={[
            {
              key: 'student',
              header: t.students.student,
              render: (student) => <PersonLine person={student} to={personLink(student)} />,
            },
            { key: 'since', header: t.students.since, render: ({ startsOn }) => formatDate(startsOn, language) },
            ...(canManage
              ? [
                  {
                    key: 'action',
                    header: t.students.action,
                    render: (student) => (
                      <IconButton
                        icon="close"
                        label={t.students.withdraw(student.fullName)}
                        onClick={() => setLeaving(student)}
                      />
                    ),
                  },
                ]
              : []),
          ]}
        />
      </div>
      <Dialog open={open === 'edit'} title={t.form.edit} onClose={close}>
        {open === 'edit' && (
          <ClassForm
            schoolId={schoolId}
            group={group}
            onCancel={close}
            onDone={() => {
              close()
              toast({ type: 'success', message: t.form.saved })
            }}
          />
        )}
      </Dialog>
      <Dialog open={open === 'add'} title={t.add.title} onClose={close}>
        {open === 'add' && (
          <AddStudents
            schoolId={schoolId}
            group={group}
            PersonLine={PersonLine}
            onCancel={close}
            onDone={(count) => {
              close()
              toast({ type: 'success', message: t.add.done(count) })
            }}
          />
        )}
      </Dialog>
      <ConfirmDialog
        title={t.remove.title}
        text={open === 'remove' && t.remove.text(label)}
        action={t.remove.action}
        loading={remove.isPending}
        onConfirm={confirmRemove}
        onClose={close}
      />
      <ConfirmDialog
        title={t.students.withdrawTitle}
        text={leaving && t.students.withdrawText(leaving.fullName)}
        action={t.students.withdrawAction}
        loading={withdraw.isPending}
        onConfirm={confirmWithdraw}
        onClose={() => setLeaving(null)}
      />
    </>
  )
}
