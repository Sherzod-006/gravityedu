export const USER = { personId: '1', fullName: 'Sinov Shaxs', email: 'sinov@example.com' }
export const SCHOOL = { school: { id: 'demo', name: '12-M' }, roles: ['TEACHER', 'DIRECTOR'] }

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
  await page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: SCHOOL }))
}
