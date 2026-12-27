export const USER = { personId: '1', fullName: 'Sinov Shaxs', email: 'sinov@example.com' }
export const SCHOOL = { school: { id: 'demo', name: '12-M' }, roles: ['TEACHER', 'DIRECTOR'] }

export const DEVICES = [
  { id: 'd1', createdAt: '2026-12-27T09:30:00.000Z', current: true },
  { id: 'd2', createdAt: '2026-12-20T05:00:00.000Z', current: false },
  { id: 'd3', createdAt: '2026-12-10T05:00:00.000Z', current: false },
]

/** Kabinet sahifalarida (`/me`, `/school`) foydalanuvchi kirgan, qolganlarida mehmon. */
export async function mockCabinet(page) {
  await page.route('**/api/auth/session', (route) => {
    const { pathname } = new URL(route.request().headers().referer)
    const user = /^\/(me|school)(\/|$)/.test(pathname) ? USER : null
    return route.fulfill({ json: { user } })
  })
  await page.route('**/api/me/schools', (route) =>
    route.fulfill({ json: { items: [SCHOOL], nextCursor: null } }),
  )
  await page.route('**/api/me/sessions', (route) =>
    route.fulfill({ json: { items: DEVICES, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: SCHOOL }))
}
