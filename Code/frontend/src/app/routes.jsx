import { GatePage } from '../features/attendance/pages/GatePage.jsx'
import { MembersPage } from '../features/schools/pages/MembersPage.jsx'
import { PersonalLayout, PlatformLayout, SchoolLayout } from './layouts/areas.jsx'
import { PublicLayout } from './layouts/PublicLayout.jsx'
import { platformNav, publicNav, schoolNav } from './navigation.js'
import {
  ErrorPage,
  HomePage,
  LoadingPage,
  NotFoundPage,
  PendingPage,
  ProfilePage,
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
  gate: <GatePage />,
}

export const routes = [
  area('/', <PublicLayout />, [
    { index: true, element: <HomePage /> },
    ...publicNav.map(({ to, label }) => ({
      path: to.slice(1),
      element: <PendingPage title={label} />,
    })),
    ...(import.meta.env.DEV ? [designRoute] : []),
  ]),
  area('/me', <PersonalLayout />, [{ index: true, element: <ProfilePage /> }]),
  area('/platform', <PlatformLayout />, pending(platformNav)),
  area('/school/:schoolId', <SchoolLayout />, [
    ...withReady(SCHOOL_PAGES, schoolNav),
    { path: 'people/:publicId', element: <SchoolMemberPage /> },
  ]),
]
