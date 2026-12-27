import { ClassesPage } from '../features/academics/pages/ClassesPage.jsx'
import { GatePage } from '../features/attendance/pages/GatePage.jsx'
import { ChildrenPage } from '../features/guardians/pages/ChildrenPage.jsx'
import { CreateChildPage } from '../features/guardians/pages/CreateChildPage.jsx'
import { HelpPage, RequestChildPage, ServicesPage } from '../features/guardians/pages/HelpPages.jsx'
import { SchoolGuardiansPage } from '../features/guardians/pages/SchoolGuardiansPage.jsx'
import { MembersPage } from '../features/schools/pages/MembersPage.jsx'
import { RolesPage } from '../features/schools/pages/RolesPage.jsx'
import { PersonalLayout, PlatformLayout, SchoolLayout } from './layouts/areas.jsx'
import { PublicLayout } from './layouts/PublicLayout.jsx'
import { platformNav, publicNav, schoolNav } from './navigation.js'
import {
  ChildHandOverPage,
  ErrorPage,
  HomePage,
  LoadingPage,
  MyChildPage,
  MyGuardiansPage,
  NotFoundPage,
  PendingPage,
  ProfilePage,
  SchoolClassPage,
  SchoolDashboardPage,
  SchoolMemberPage,
} from './pages.jsx'

// Modul qurilganda uning yo‘li shu yerda haqiqiy sahifaga almashtiriladi.
const pending = (groups) =>
  groups
    .flatMap((group) => group.items)
    .map(({ path, label }) => ({
      ...(path ? { path } : { index: true }),
      element: <PendingPage title={label} />,
    }))

/** `ready` — qurilgan sahifalar (`{ yo‘l: element }`, bosh sahifa `''`), qolgan bo‘limlar kutadi. */
const withReady = (ready, groups) =>
  pending(groups).map((route) => {
    const element = ready[route.path ?? '']
    return element ? { ...route, element } : route
  })

const area = (path, layout, children) => ({
  path,
  element: layout,
  HydrateFallback: LoadingPage,
  children: [
    {
      errorElement: <ErrorPage />,
      children: [...children, { path: '*', element: <NotFoundPage /> }],
    },
  ],
})

const designRoute = {
  path: 'design',
  lazy: async () => {
    const { DesignPage } = await import('../features/design/pages/DesignPage.jsx')
    return { Component: DesignPage }
  },
}

const SCHOOL_PAGES = {
  '': <SchoolDashboardPage />,
  // `key`: bir sahifadan ikkinchisiga o‘tganda qidiruv tozalanadi.
  staff: <MembersPage key="staff" group="staff" />,
  students: <MembersPage key="students" group="students" />,
  parents: <SchoolGuardiansPage />,
  'class-groups': <ClassesPage />,
  gate: <GatePage />,
  roles: <RolesPage />,
}

export const routes = [
  area('/', <PublicLayout />, [
    { index: true, element: <HomePage /> },
    ...publicNav.map(({ to, label }) => ({
      path: to.slice(1),
      element: <PendingPage title={label} />,
    })),
    { path: 'help', element: <HelpPage /> },
    { path: 'help/services', element: <ServicesPage /> },
    ...(import.meta.env.DEV ? [designRoute] : []),
  ]),
  area('/me', <PersonalLayout />, [{ index: true, element: <ProfilePage /> }]),
  area('/children', <PersonalLayout />, [
    { index: true, element: <ChildrenPage /> },
    { path: ':childId', element: <MyChildPage /> },
  ]),
  area('/guardians', <PersonalLayout />, [{ index: true, element: <MyGuardiansPage /> }]),
  area('/help/services/parent', <PersonalLayout />, [{ index: true, element: <RequestChildPage /> }]),
  area('/help/services/child', <PersonalLayout />, [{ index: true, element: <CreateChildPage /> }]),
  area('/help/services/handover', <PersonalLayout />, [{ index: true, element: <ChildHandOverPage /> }]),
  area('/platform', <PlatformLayout />, pending(platformNav)),
  area('/school/:schoolId', <SchoolLayout />, [
    ...withReady(SCHOOL_PAGES, schoolNav),
    { path: 'class-groups/:classId', element: <SchoolClassPage /> },
    { path: 'people/:publicId', element: <SchoolMemberPage /> },
  ]),
]
