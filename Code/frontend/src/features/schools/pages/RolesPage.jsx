import { useState } from 'react'
import { useOutletContext, useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { IconButton } from '../../../components/IconButton.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { useToast } from '../../../components/toast-context.js'
import { useTexts } from '../../../lib/texts.js'
import { useDeleteRole, useSchoolRoles } from '../api.js'
import { AssignRoleForm } from '../components/AssignRoleForm.jsx'
import { RoleBadges } from '../components/RoleBadges.jsx'
import { RoleForm } from '../components/RoleForm.jsx'
import { buildTree, OUTSIDE_TREE } from '../role-tree.js'
import { useSchoolsTexts } from '../texts.js'
import styles from './RolesPage.module.css'

function Scope({ role }) {
  const t = useSchoolsTexts().access
  if (role.code === 'HOMEROOM_TEACHER') return t.homeroomScope
  return role.gradeFrom ? t.grades(role.gradeFrom, role.gradeTo) : t.wholeSchool
}

function RoleCard({ role, nameOf, onOpen }) {
  const t = useSchoolsTexts().access
  const name = nameOf(role.id)
  return (
    <div className={styles.role}>
      <div className={styles.head}>
        <h3>
          <RoleBadges roles={[role.name ?? role.code]} />
        </h3>
        <div className={styles.buttons}>
          {role.assignable && role.code !== 'STUDENT' && (
            <IconButton icon="invite" label={t.assign(name)} onClick={() => onOpen('assign', role)} />
          )}
          {role.editable && <IconButton icon="edit" label={t.edit(name)} onClick={() => onOpen('edit', role)} />}
          {role.editable && role.code === 'CUSTOM' && (
            <IconButton icon="remove" label={t.remove(name)} onClick={() => onOpen('remove', role)} />
          )}
        </div>
      </div>
      <ul className={styles.facts}>
        {/* Sinf rahbari a’zolik emas, odami sinflar sahifasida ko‘rinadi. */}
        {role.code !== 'HOMEROOM_TEACHER' && <li>{t.members(role.memberCount)}</li>}
        {!OUTSIDE_TREE.includes(role.code) && (
          <li>
            <Scope role={role} />
          </li>
        )}
      </ul>
      {role.superiorIds.length > 1 && (
        <p className={styles.muted}>{t.reportsTo(role.superiorIds.map(nameOf).join(', '))}</p>
      )}
      {role.permissions.length > 0 && (
        <details className={styles.permissions}>
          <summary>{t.permissionCount(role.permissions.length)}</summary>
          <ul>
            {role.permissions.map((permission) => (
              <li key={permission}>
                <Icon name="success" />
                {t.permissionNames[permission]}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function Branch({ nodes, ...props }) {
  return (
    <ul className={styles.branch}>
      {nodes.map(({ role, children }) => (
        <li key={role.id}>
          <RoleCard role={role} {...props} />
          {children.length > 0 && <Branch nodes={children} {...props} />}
        </li>
      ))}
    </ul>
  )
}

/** Maktab rollari: kim kimga bo‘ysunadi va nima qila oladi. */
export function RolesPage() {
  const { access: t, members } = useSchoolsTexts()
  const { common, roles: names } = useTexts()
  const toast = useToast()
  const { schoolId } = useParams()
  const own = useOutletContext()
  const { data, error, refetch } = useSchoolRoles(schoolId)
  const remove = useDeleteRole(schoolId)
  /** `{ kind: 'add' | 'edit' | 'assign' | 'remove', role? }` */
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)

  if (!data) {
    return (
      <>
        <PageHeader title={t.title} />
        {error ? (
          <StateView
            type="error"
            title={error.message}
            action={error.status !== 403 && <Button onClick={() => refetch()}>{common.retry}</Button>}
          />
        ) : (
          <StateView type="loading" />
        )}
      </>
    )
  }

  const roles = data.items
  const nameOf = (id) => {
    const role = roles.find((item) => item.id === id)
    return role?.name ?? names[role?.code]
  }
  const props = { nameOf, onOpen: (kind, role) => setOpen({ kind, role }) }
  const removing = open?.kind === 'remove' ? open.role : null
  const blocked =
    removing &&
    ((removing.memberCount > 0 && t.inUse(removing.memberCount)) ||
      (roles.some(({ superiorIds }) => superiorIds.includes(removing.id)) && t.hasSubordinates))
  const done = (message) => {
    close()
    toast({ type: 'success', message })
  }
  const confirmRemove = async () => {
    try {
      await remove.mutateAsync(removing.id)
      done(t.removed)
      setTimeout(() => document.getElementById('main')?.focus())
    } catch ({ message }) {
      close()
      toast({ type: 'error', message })
    }
  }

  return (
    <>
      <PageHeader
        title={t.title}
        description={t.lead}
        actions={
          <Button variant="primary" onClick={() => setOpen({ kind: 'add' })}>
            <Icon name="add" />
            {t.add}
          </Button>
        }
      />
      <section className={styles.section}>
        <h2>{t.staff}</h2>
        <Branch nodes={buildTree(roles)} {...props} />
      </section>
      <section className={styles.section}>
        <h2>{t.others}</h2>
        <p className={styles.muted}>{t.othersHint}</p>
        <Branch
          nodes={roles.filter(({ code }) => OUTSIDE_TREE.includes(code)).map((role) => ({ role, children: [] }))}
          {...props}
        />
      </section>
      <Dialog
        open={open?.kind === 'add' || open?.kind === 'edit'}
        title={open?.role ? t.edit(nameOf(open.role.id)) : t.add}
        onClose={close}
      >
        {(open?.kind === 'add' || open?.kind === 'edit') && (
          <RoleForm
            schoolId={schoolId}
            role={open.role}
            roles={roles}
            own={own}
            onCancel={close}
            onDone={() => done(open.role ? t.saved : t.added)}
          />
        )}
      </Dialog>
      <Dialog open={open?.kind === 'assign'} title={members.staff.add} onClose={close}>
        {open?.kind === 'assign' && (
          <AssignRoleForm schoolId={schoolId} group="staff" roleId={open.role.id} onDone={close} onCancel={close} />
        )}
      </Dialog>
      <Dialog
        open={removing !== null}
        title={t.removeTitle}
        onClose={close}
        actions={
          <>
            <Button data-autofocus onClick={close}>
              {blocked ? common.close : t.cancel}
            </Button>
            {!blocked && (
              <Button variant="danger" loading={remove.isPending} onClick={confirmRemove}>
                {t.removeAction}
              </Button>
            )}
          </>
        }
      >
        {removing && <p>{blocked || t.removeText(removing.name)}</p>}
      </Dialog>
    </>
  )
}
