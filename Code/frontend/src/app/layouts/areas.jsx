import { useParams } from 'react-router'
import { useTexts } from '../../lib/texts.js'
import { personalNav, platformNav, schoolNav } from '../navigation.js'
import { WorkspaceLayout } from './WorkspaceLayout.jsx'

export function PersonalLayout() {
  const { shell } = useTexts()
  return <WorkspaceLayout base="/me" context={shell.profile} groups={personalNav} />
}

export function PlatformLayout() {
  const { shell } = useTexts()
  return <WorkspaceLayout base="/platform" context={shell.platform} groups={platformNav} />
}

// Maktab nomi va rol 3-bosqichda a’zolik ma’lumotidan olinadi.
export function SchoolLayout() {
  const { shell } = useTexts()
  const { schoolId } = useParams()
  return (
    <WorkspaceLayout
      base={`/school/${schoolId}`}
      context={shell.school}
      role={shell.noRole}
      groups={schoolNav}
    />
  )
}
