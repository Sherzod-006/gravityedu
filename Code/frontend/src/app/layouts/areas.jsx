import { useParams } from 'react-router'
import { personalNav, platformNav, schoolNav } from '../navigation.js'
import { WorkspaceLayout } from './WorkspaceLayout.jsx'

export function PersonalLayout() {
  return <WorkspaceLayout base="/me" context="Shaxsiy profil" groups={personalNav} />
}

export function PlatformLayout() {
  return <WorkspaceLayout base="/platform" context="Platforma boshqaruvi" groups={platformNav} />
}

// Maktab nomi va rol 3-bosqichda a’zolik ma’lumotidan olinadi.
export function SchoolLayout() {
  const { schoolId } = useParams()
  return (
    <WorkspaceLayout
      base={`/school/${schoolId}`}
      context="Maktab kabineti"
      role="Rol tanlanmagan"
      groups={schoolNav}
    />
  )
}
