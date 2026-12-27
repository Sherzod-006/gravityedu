import { useParams } from 'react-router'
import { Button } from '../../components/Button.jsx'
import { StateView } from '../../components/StateView.jsx'
import { useSession } from '../../features/auth/api.js'
import { RequireSession } from '../../features/auth/components/RequireSession.jsx'
import { useWorkspace } from '../../features/schools/api.js'
import { RoleBadges } from '../../features/schools/components/RoleBadges.jsx'
import { AccessDenied } from '../../features/schools/pages/AccessDenied.jsx'
import { useTexts } from '../../lib/texts.js'
import { platformNav, schoolNav, visibleTo } from '../navigation.js'
import { PublicLayout } from './PublicLayout.jsx'
import { WorkspaceLayout } from './WorkspaceLayout.jsx'

/** Shaxsiy sahifalar (profil, farzandlarim, ota-onam): yon menyusiz, kirish talab qilinadi. */
export function PersonalLayout() {
  return (
    <RequireSession frame={PublicLayout}>
      <PublicLayout />
    </RequireSession>
  )
}

// Platforma rollari hali belgilanmagan, bo‘limlarda ma’lumot yo‘q. Himoya rollar bilan birga qo‘shiladi.
export function PlatformLayout() {
  const { shell } = useTexts()
  return <WorkspaceLayout base="/platform" context={shell.platform} groups={platformNav} />
}

function SchoolWorkspace() {
  const { common } = useTexts()
  const { schoolId } = useParams()
  const session = useSession()
  const { data, isPending, error, refetch } = useWorkspace(schoolId)

  if (error?.status === 403) {
    return (
      <PublicLayout>
        <AccessDenied />
      </PublicLayout>
    )
  }
  if (!data) {
    return (
      <PublicLayout>
        {isPending ? (
          <StateView type="loading" />
        ) : (
          <StateView
            type="error"
            title={error.message}
            action={<Button onClick={() => refetch()}>{common.retry}</Button>}
          />
        )}
      </PublicLayout>
    )
  }
  return (
    <WorkspaceLayout
      base={`/school/${schoolId}`}
      context={data.school.name}
      role={<RoleBadges roles={data.roles} />}
      groups={visibleTo(data.permissions, schoolNav)}
      outletContext={{ user: session.data.user, roles: data.roles, permissions: data.permissions }}
    />
  )
}

export function SchoolLayout() {
  return (
    <RequireSession frame={PublicLayout}>
      <SchoolWorkspace />
    </RequireSession>
  )
}
