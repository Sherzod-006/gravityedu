import { useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router'
import { Button } from '../../../components/Button.jsx'
import { Dialog } from '../../../components/Dialog.jsx'
import { Icon } from '../../../components/Icon.jsx'
import { PageHeader } from '../../../components/PageHeader.jsx'
import { StateView } from '../../../components/StateView.jsx'
import { Status } from '../../../components/Status.jsx'
import { useToast } from '../../../components/toast-context.js'
import { hasRole, LEADER_ROLES } from '../../../lib/roles.js'
import { useTexts } from '../../../lib/texts.js'
import { useClassGroups } from '../api.js'
import { ClassForm } from '../components/ClassForm.jsx'
import { Occupancy } from '../components/Occupancy.jsx'
import styles from '../components/academics.module.css'
import { classLabel, useAcademicsTexts } from '../texts.js'

function ClassCard({ group }) {
  const t = useAcademicsTexts()
  return (
    <li className={styles.card}>
      <h3>
        <Link to={group.id}>{classLabel(group)}</Link>
      </h3>
      <Occupancy group={group} />
      {group.homeroom ? (
        <p className={styles.homeroom}>
          <Icon name="teacher" />
          <span>
            <span className="visually-hidden">{t.homeroom}: </span>
            {group.homeroom.fullName}
          </span>
        </p>
      ) : (
        <Status tone="warning">{t.noHomeroom}</Status>
      )}
    </li>
  )
}

/** Joriy o‘quv yilining sinflari. Hamma xodim ko‘radi, rahbarlar ochadi. */
export function ClassesPage() {
  const t = useAcademicsTexts()
  const { common } = useTexts()
  const toast = useToast()
  const navigate = useNavigate()
  const { schoolId } = useParams()
  const canManage = hasRole(useOutletContext().roles, LEADER_ROLES)
  const [creating, setCreating] = useState(false)
  const { data, error, refetch } = useClassGroups(schoolId)
  const grades = [...new Set(data?.items.map(({ grade }) => grade))]

  const create = canManage && (
    <Button variant="primary" onClick={() => setCreating(true)}>
      <Icon name="add" />
      {t.form.create}
    </Button>
  )

  return (
    <>
      <PageHeader
        title={t.title}
        description={data && t.year(data.academicYear)}
        actions={grades.length > 0 && create}
      />
      {!data && !error && <StateView type="loading" />}
      {!data && error && (
        <StateView
          type="error"
          title={error.message}
          action={error.status !== 403 && <Button onClick={() => refetch()}>{common.retry}</Button>}
        />
      )}
      {data && grades.length === 0 && (
        <StateView type="empty" title={t.empty} description={canManage && t.emptyHint} action={create} />
      )}
      {canManage && grades.length > 0 && data.unassignedCount > 0 && (
        <Status tone="info">{t.unassigned(data.unassignedCount)}</Status>
      )}
      {grades.map((grade) => (
        <section key={grade} className={styles.grade}>
          <h2>{t.grade(grade)}</h2>
          <ul className={styles.cards}>
            {data.items
              .filter((group) => group.grade === grade)
              .map((group) => (
                <ClassCard key={group.id} group={group} />
              ))}
          </ul>
        </section>
      ))}
      <Dialog open={creating} title={t.form.create} onClose={() => setCreating(false)}>
        {creating && (
          <ClassForm
            schoolId={schoolId}
            onCancel={() => setCreating(false)}
            onDone={(group) => {
              toast({ type: 'success', message: t.form.created(classLabel(group)) })
              navigate(group.id)
            }}
          />
        )}
      </Dialog>
    </>
  )
}
