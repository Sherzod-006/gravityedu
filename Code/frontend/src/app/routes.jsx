import { DashboardPage } from '../features/schools/pages/DashboardPage.jsx'
import { PersonalLayout, PlatformLayout, SchoolLayout } from './layouts/areas.jsx'
import { PublicLayout } from './layouts/PublicLayout.jsx'
import { personalNav, platformNav, publicNav, schoolNav } from './navigation.js'
import { ErrorPage, HomePage, LoadingPage, NotFoundPage, PendingPage, ProfilePage } from './pages.jsx'

// Modul qurilganda uning yo‘li shu yerda haqiqiy sahifaga almashtiriladi.
const pending = (groups) =>
  groups
    .flatMap((group) => group.items)
    .map(({ path, label }) => ({
      ...(path ? { path } : { index: true }),
      element: <PendingPage title={label} />,
    }))

/** Bosh sahifasi tayyor, qolgan bo‘limlari hali qurilmagan hudud. */
const withIndex = (element, groups) => [
  { index: true, element },
  ...pending(groups).filter((route) => !route.index),
]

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

export const routes = [
  area('/', <PublicLayout />, [
    { index: true, element: <HomePage /> },
    ...publicNav.map(({ to, label }) => ({
      path: to.slice(1),
      element: <PendingPage title={label} />,
    })),
    ...(import.meta.env.DEV ? [designRoute] : []),
  ]),
  area('/me', <PersonalLayout />, withIndex(<ProfilePage />, personalNav)),
  area('/platform', <PlatformLayout />, pending(platformNav)),
  area('/school/:schoolId', <SchoolLayout />, withIndex(<DashboardPage />, schoolNav)),
]
